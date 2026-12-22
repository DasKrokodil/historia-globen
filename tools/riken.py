#!/usr/bin/env python3
"""Bygger rikesfilerna i data/empires/ ur Cliopatria (R1–R6).

Varje rike (grupp) får en egen fil, data/empires/<grupp>.json, som laddas först när
riket behövs. data/empires/index.json listar alla riken med namn, färg och tidsspann,
och laddas vid start. Geometrin förenklas och perioder där gränsen knappt ändras
slås ihop, så att filerna blir små.

Faktarutorna (fältet facts i index.json, #170), rikenas symboler (symbol, #301) och egna faktarutor
för enskilda riken i en grupp (polityFacts, #301) skrivs för hand och behålls: skriptet läser den
befintliga index.json och för över de fälten i varje grupp när filen skrivs igen. Detsamma gäller
fältet vanished för försvunna länder (#72): årtal, föregångare, efterträdare och, för länder
utan gräns i Cliopatria, en punkt, och uncertainBorder för osäkra gränser (#73).

Kör från projektets rot, med Cliopatria-filen (cliopatria_polities_only_v021.geojson ur cliopatria.geojson.zip
i version 0.2.1 på Zenodo, https://zenodo.org/records/23128623, doi:10.5281/zenodo.23128623, CC BY 4.0;
posten 13363121 är version 0.0.1 och ger andra riken, #1616):
    python3 tools/riken.py <cliopatria.geojson> [--ut=<mapp>] [--bara=<grupp>,<grupp>…]
--bara bygger bara de angivna grupperna och lämnar övriga filer och index-poster orörda (#2903). Vilka befintliga filer
en hel körning ändrar, och varför: docs/referens/riken-bygge.md.
Kräver shapely 2.1 eller senare med GEOS 3.12 eller senare (pip install 'shapely>=2.1'; DasKrokodils ja i #1765 2026-11-20
och 2026-11-26), för shapely.coverage_simplify och coverage_invalid_edges. Verktyget stannar med ett tydligt fel med en äldre.

Delade gränser (#1765, steg 2, docs/beslut/2026-11-26-delade-granser-steg-2.md): grupperna i en region i SHARED_REGIONS
förenklas tillsammans som en täckning, så att grannar får samma gräns där de möts. Det är alltid på; en vanlig körning bygger
alltså samma filer som i repot. Regionerna är Brittiska öarna (England, Skottland och Man med föregångarna, Nordsjöväldet och
Angevinska riket, 500–1708) och Ryssland och Sibirien (Moskvariket, Novgorod, Ryska tsardömet, Gyllene horden, khanaten och
grannarna i Centralasien och Kalmarunionen, 1294–1600). Övriga riken förenklas var för sig som förut. Englands gräns i
Cliopatria omfattar Wales och från 1210 delar av Irland, och Dalriadas nordöstra Irland 540–643; egna irländska eller walesiska
riken finns inte i data/empires. En yta som två riken i en region delar i Cliopatria (Isle of Man vissa år) ritas i båda.
Mätningen: docs/granskningar/2026-11-26-delade-granser-steg-2.md. --ut=<mapp> skriver filerna i en annan mapp än data/empires,
till exempel för att jämföra en ny region med dagens filer; de handskrivna fälten läses ändå ur data/empires.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import MultiPolygon, Polygon, box, mapping, shape
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parent))
from riken_bevara import KEEP, keep_langs, kept_fields, old_influence_names, order_like, point_group  # noqa: E402  (#1220, #2930)
from cliopatria_ar import las_cliopatria  # noqa: E402  (#1989)

ROOT = Path(__file__).resolve().parent.parent
# KEEP (fält i index.json som skrivs för hand och behålls, bland annat flags och modernState) står i tools/riken_bevara.py (#1220)
TOL = 0.2      # förenkling i grader (Douglas-Peucker)
MERGE = 0.02   # slå ihop perioder där gränsen ändras mindre än så här stor del av ytan
# Perioder från SPLIT_FROM slås inte ihop när gränsen ändras med en sammanhängande del som är större än SPLIT_KM2
# och större än SPLIT_SHARE av riket, även om ändringen är mindre än MERGE (#1732: Hatay, 0,6 procent av Turkiet,
# kom till Turkiet 1939 men försvann i sammanslagningen). SPLIT_SHARE håller tillväxten nere i de stora imperierna
# (DasKrokodil 2026-11-15: filerna växer cirka 10 procent i stället för 15 med bara km2-gränsen).
# Räknas på Cliopatrias ogenomskurna gränser; smala remsor (under cirka 2 * SLIVER grader breda) räknas inte,
# eftersom samma gräns är något olika ritad olika år i Cliopatria.
SPLIT_FROM = 1800
SPLIT_KM2 = 2000
SPLIT_SHARE = 0.005
SLIVER = 0.02
MIN_AREA = 0.02  # öar mindre än så här (kvadratgrader, cirka 200 km2) tas bort
# Rester (#1333): en period i en Cliopatria-post som är mindre än REMNANT_SHARE av postens största period och
# till mindre än REMNANT_INSIDE av sin yta ligger utanför postens övriga, större perioder hoppas över (drop_remnants)
REMNANT_SHARE = 0.01
REMNANT_INSIDE = 0.5

# Grupper som förenklas finare än förut men där namnets plats och sammanslagningen av perioder räknas med den
# gamla förenklingen (grupp -> grader), så att bara gränsens kust blir finare och perioderna står kvar (Danmark och Sverige, #1466)
SAME_AS_TOL = {'danmark': 0.3, 'konungariket-danmark': TOL, 'kalmarunionen': TOL, 'svenska-stormaktsvaldet': TOL}

# Stora, utspridda imperier förenklas hårdare så att filen blir lagom stor: grupp -> (TOL, MERGE, MIN_AREA)
# Små stater som visas som punkter, med gränsen ur Natural Earth (#722)
SMALL_STATES = ('saint-kitts-och-nevis', 'mikronesiska-federationen', 'kiribati', 'komorerna', 'liechtenstein',
                'maldiverna', 'marshalloarna', 'nauru', 'samoa', 'san-marino', 'tonga', 'tuvalu', 'andorra', 'monaco')
OVERRIDES = {'brittiska-imperiet': (0.3, 0.08, 0.08),
             'spanska-imperiet': (0.3, 0.08, 0.08), 'portugisiska-imperiet': (0.3, 0.08, 0.08),
             'ryska-imperiet': (0.3, 0.05, 0.08),
             # R5 (#71): kolonialvälden med många öar och Sovjetunionens långa kust
             'nederlandska-kolonialvaldet': (0.3, 0.08, 0.08), 'franska-kolonialvaldet': (0.3, 0.05, 0.08),
             'japanska-imperiet': (0.3, 0.05, 0.08), 'sovjetunionen': (0.3, 0.05, 0.08),
             # R7 (#407): USA med Alaska, de arktiska öarna och Stilla havet
             'usa': (0.3, 0.05, 0.08),
             # Kanada, Ryssland och Australien med långa kuster och många öar
             # Kanada slår ihop perioder under 2,5 procent (#1333), så att perioden med Newfoundland och Labrador från 1949
             # (3,3 procent av ytan) står kvar
             'kanada': (0.3, 0.025, 0.08), 'australien': (0.3, 0.05, 0.08),
             # Ryssland: perioderna slås aldrig ihop, så att små ändringar (som Krim, cirka 0,2 procent av ytan) inte försvinner
             'ryska-federationen': (0.3, 0.0, 0.08),
             # Israel och Palestina (#644): små länder med smala gränsområden (Gaza är cirka 10 km bred), så
             # förenklingen är finare, annars försvinner Gaza och gränserna mot Västbanken hamnar fel
             'israel': (0.03, 0.02, 0.02), 'palestina': (0.03, 0.02, 0.02),
             # Nutida stater (#644): Danmark med Grönland, Kina och Indonesien med många öar.
             # Danmarks och Sveriges grupper förenklas finare (0,1 grader), annars förenklas Öresundskusten bort och
             # Köpenhamn och Helsingborg hamnar långt utanför gränsen (#1466)
             'danmark': (0.1, 0.05, 0.08),
             'konungariket-danmark': (0.1, MERGE, MIN_AREA), 'kalmarunionen': (0.1, MERGE, MIN_AREA),
             'svenska-stormaktsvaldet': (0.1, MERGE, MIN_AREA),
             # Nordsjöväldet som Danmark, så att den danska kusten inte hoppar 1017/1018 och 1055/1056 (#1602, geografen)
             'nordsjovaldet': (0.1, MERGE, MIN_AREA),
             # Strathclyde, Skottland, de angelsaxiska rikena, Dalriada (#1721, #1744) och Moskvariket (#1743) förenklades förut finare
             # mot överlapp med grannarna; sedan steg 2 av #1765 förenklas de tillsammans med grannarna (SHARED_REGIONS)
             'kina': (0.3, 0.05, 0.08), 'indonesien': (0.2, 0.05, 0.05),
             # Gambia (cirka 30 km bred längs floden) och Libanon är smala: finare förenkling för dem och grannarna Senegal och
             # Syrien, annars täcker grannarnas förenklade gräns en stor del av landet
             'gambia': (0.05, 0.02, 0.02), 'libanon': (0.05, 0.02, 0.02),
             'senegal': (0.05, 0.02, 0.02), 'syrien': (0.05, 0.005, 0.02),
             # Tyskland 1949–1990 och Frankrike (#1706): med 0,2 grader fylls Västberlin i DDR-ytan och Frankrikes gräns
             # buktar in över Saarland (Saarbrücken ligger cirka 5 km från gränsen)
             'osttyskland': (0.05, MERGE, MIN_AREA), 'vasttyskland': (0.05, MERGE, MIN_AREA), 'frankrike': (0.1, MERGE, MIN_AREA),
             'polen': (0.05, MERGE, MIN_AREA),  # Słubice och Zgorzelec ligger vid Oder–Neisse (#1750)
             'belgien': (0.05, MERGE, MIN_AREA),  # Eupen ligger cirka 15 km från gränsen mot Tyskland (#1730)
             # Fria staden Danzig, cirka 2 000 km2 (#1746): Cliopatrias gräns skiljer sig cirka 3 procent 1936 utan att källorna
             # nämner någon ändring, så perioderna slås ihop under 10 procent
             'fria-staden-danzig': (0.02, 0.1, 0.005),
             # Luxemburg och Singapore är små
             # Sydkorea (#1500): med 0,2 grader blir Jeju en smal triangel och Taeans kust försvinner; förut doldes det 1948–1966
             # av USA:s yta över Korea
             'sydkorea': (0.05, MERGE, MIN_AREA),
             'luxemburg': (0.03, 0.02, 0.005), 'singapore': (0.02, 0.02, 0.005),
             # Malaysias förenklade gräns täckte annars en del av Singapore över Johorsundet
             'malaysia': (0.03, 0.02, 0.02),
             # Små önationer (fjortonde omgången): finare förenkling och små öar behålls, annars blir öarna trianglar
             'malta': (0.02, 0.02, 0.001), 'barbados': (0.02, 0.02, 0.001), 'dominica': (0.02, 0.02, 0.001),
             'saint-lucia': (0.02, 0.02, 0.001), 'antigua-och-barbuda': (0.02, 0.02, 0.001),
             'saint-vincent-och-grenadinerna': (0.02, 0.02, 0.001), 'grenada': (0.02, 0.02, 0.001),
             'seychellerna': (0.02, 0.02, 0.001), 'palau': (0.02, 0.02, 0.001),
             # Östtimor (femtonde omgången) blir annars en triangel
             'osttimor': (0.03, 0.02, 0.005),
             # Afrika och danska kolonier (#1388): Oyo och Ashanti börjar små (6 000–33 000 km²), Grönlands kolonier
             # är en smal kust, och de små kolonierna (300–2 200 km²) behåller alla öar och fort
             'oyoriket': (0.03, 0.02, 0.005), 'ashantiriket': (0.03, 0.02, 0.005), 'kongoriket': (0.05, 0.02, 0.01),
             'gronland-koloni': (0.08, 0.03, 0.005),
             # Ruanda-Urundi (#1330) är 50 000 km² och blir annars kantigt
             'belgiska-kongo': (0.1, 0.02, 0.02),
             'danska-indien': (0.002, 0.02, 0), 'danska-guldkusten': (0.002, 0.02, 0),
             # Amerika före 1429 (#556): små riken (2 000–100 000 km²) blir annars fyrhörningar
             'chimor': (0.03, 0.02, 0.005), 'purepecha': (0.03, 0.02, 0.005), 'inkariket': (0.05, 0.02, 0.02),
             # Aztekriket och Texcoco (#1443): med 0,2 grader blir Tenochtitlan (cirka 2 400 km²) en triangel, och förbundet
             # överlappar Purépecha med cirka 1 000 km² 1475–1520
             'aztekriket': (0.03, 0.02, 0.005), 'texcoco': (0.03, 0.02, 0.005),
             # Små stater ur Natural Earth (#722): nästan ingen förenkling, och alla öar behålls
             **{g: (0.002, 0.02, 0) for g in SMALL_STATES},
             # Venedig (omgång 10, #1331): Istrien (cirka 60 km²) och öarna i lagunen tappas annars som för små delar
             'republiken-venedig': (0.03, 0.02, 0)}

# Rhenförbundets medlemmar i Cliopatria (#2976), efter Wikipedias lista över medlemmar (en.wikipedia.org/wiki/Confederation_of_the_Rhine):
# Cliopatria har poster för dem här; Arenberg, Erfurt, Frankfurt med flera saknar egen post. Preussen, Österrike, danska Holstein och
# svenska Pommern var inte medlemmar. Posten för Hohenzollern-Sigmaringen finns från 1806 (1806–1810 och från 1811)
RHENFORBUNDET_MEDLEMMAR = ['Kingdom of Bavaria', 'Kingdom of Württemberg', 'Grand Duchy of Baden', 'Grand Duchy of Berg',
                           'Grand Duchy of Hesse', 'Duchy of Nassau', 'Grand Duchy of Würzburg', 'Principality of Regensberg',
                           'Kingdom of Westphalia', 'Kingdom of Saxony', 'Duchy of Mecklenburg', 'Duchy of Anhalt', 'Saxe-Altenburg',
                           'Grand Duchy of Saxe-Weimar-Eisenach', 'Principality of Reuss-Gera', 'Principality of Lippe',
                           'Principality of Waldeck and Pyrmont', 'Principality of Hohenzollern-Sigmaringen',
                           'Free City of Lübeck', 'Principality of Liechtenstein', 'Duchy of Oldenburg']
# Tyska förbundet omfattade inte Östpreussen, Västpreussen och Posen utom 1848–1851 (Wikipedia, German Confederation)
EJ_I_FORBUNDET_AR = [(1815, 1847), (1852, 1867)]
OSTRA_PROVINSER = [('Duchy of Prussia', 1612),
                   ('Kingdom of Prussia', 1772, 'Kingdom of Prussia', 1771),
                   ('Kingdom of Prussia', 1793, 'Kingdom of Prussia', 1791)]

# grupp: (svenskt namn, engelskt namn, [(Cliopatria-namn, id, svenskt namn, färg)])
GROUPS = {
    'romarriket': ('Rom: kungadöme, republik, kejsardöme och Bysans', 'Rome: kingdom, republic, empire and Byzantium', [
        ('Roman Kingdom', 'romerska-kungadomet', 'Romerska kungadömet', '#b8433a'),
        # Cliopatria anger Q175881 för Roman Republic, som är Romerska republiken 1798–1799 (en systerrepublik); antikens
        # republik 509–27 f.Kr. är Q17167 (Wikidata, kontrollerat 2026-11-22, #2156)
        ('Roman Republic', 'romerska-republiken', 'Romerska republiken', '#b8433a', {'wikidata': 'Q17167'}),
        # Cliopatria anger fel Wikidata-id för Roman Empire (Q12544, Bysantinska riket; rätt är Q2277) och Byzantine
        # Empire (Q112039853, "Foreign relations of the Byzantine Empire"; rätt är Q12544). Med Cliopatrias id fick
        # tools/riken_namn.py Bysans namn på Romerska kejsardömet och utrikesrelationernas spanska namn på Bysantinska
        # riket (#2002, kontrollerat mot Wikidata 2026-11-20). Östromerska riket är Q12544 som i Cliopatria; dess namn
        # på spanska och franska är Wikidatas alias "Imperio romano de Oriente" och "Empire romain d'Orient".
        ('Roman Empire', 'romerska-kejsardomet', 'Romerska kejsardömet', '#b8433a', {'wikidata': 'Q2277'}),
        ('Western Roman Empire', 'vastromerska-riket', 'Västromerska riket', '#b8433a'),
        ('Eastern Roman Empire', 'ostromerska-riket', 'Östromerska riket', '#8a4fa8'),
        ('Byzantine Empire', 'bysantinska-riket', 'Bysantinska riket', '#8a4fa8', {'wikidata': 'Q12544'}),
    ]),
    'persiska-riket': ('Persiska riket (akemeniderna)', 'Achaemenid Empire', [
        ('Achaemenid Empire', 'akemenidiska-riket', 'Persiska riket', '#c08a2e'),
    ]),
    # Alexanders erövringar 331–324 f.Kr. (#1382): Cliopatria v0.2.1 har dem under namnet "Ptolemaic Kingdom" (Q2320005)
    # åren -331 till -324 i Cliopatrias räkning (astronomiskt -330 till -323, #1989), medan "Macedonian Empire" samma år bara
    # är Makedonien (218 169 km²). Ytan 331–327 f.Kr. är exakt det Persiska riket förlorade från 333 f.Kr. (Mindre Asien,
    # Levanten och Egypten, ingen överlappning med Achaemenid Empire), och 326–324 f.Kr. hela det gamla Persiska riket till
    # Indus, samma område som "Macedonian Empire" från 323 f.Kr. Ptolemaios I blev kung först 305 f.Kr. (Wikidata, Wikipedia).
    # Posterna läggs därför till Makedoniska riket de åren. Årtalen i GROUPS är astronomiska (#1989).
    'alexanders-rike': ('Makedoniska riket', 'Macedonian Empire', [
        ('Macedonian Empire', 'makedoniska-riket', 'Makedoniska riket', '#3f7fb5', {'join': [('Ptolemaic Kingdom', -330, -323)]}),
    ]),
    # Cliopatrias Wikidata-id är fel för flera riken (#2005, kontrollerat mot Wikidata 2026-11-20 via Special:EntityData):
    # Han Dynasty (Q1068371, klanen Chauhan i Indien; rätt är Q7209), Seleucid Empire (Q705904, seleukiddynastin; Q93180),
    # Sasanian Empire (Q1661685, indo-sasaniderna; Q83891) och Qin (Q1471995, Tidigare Qin 350–394; Q34756).
    'hanriket': ('Hanriket', 'Han dynasty', [
        ('Han Dynasty', 'hanriket', 'Hanriket', '#d0703a', {'wikidata': 'Q7209'}),
    ]),
    'mauryariket': ('Mauryariket', 'Maurya Empire', [
        ('Maurya Empire', 'mauryariket', 'Mauryariket', '#5f9e4a'),
    ]),
    'osmanska-riket': ('Osmanska riket', 'Ottoman Empire', [
        # Cliopatria har den osmanska provinsen Tripolitanien (dagens Libyen) som egen post, Ottoman Tripolitania 1840–1911.
        # Den läggs till riket (join) de år den finns, som Tyska riket med German Africa, så att gränsen andra år är densamma (#1330)
        ('Ottoman Empire', 'osmanska-riket', 'Osmanska riket', '#2f8f7f', {'join': ['Ottoman Tripolitania']}),
    ]),
    'mongolriket': ('Mongolriket och dess khanat', 'Mongol Empire and successor khanates', [
        ('Mongol Empire', 'mongolriket', 'Mongolriket', '#8a6d3b'),
        ('Yuan Dynasty', 'yuandynastin', 'Yuandynastin', '#a07e45'),
        ('Ilkhanate', 'ilkhanatet', 'Ilkhanatet', '#7d6235'),
        ('Chagatai Khanate', 'chagatai-khanatet', 'Chagatai-khanatet', '#96773f'),
        ('Golden Horde', 'gyllene-horden', 'Gyllene horden', '#b08c4a'),
    ]),
    'brittiska-imperiet': ('Brittiska imperiet', 'British Empire', [
        # Cliopatria räknar Botswana och Guyana till imperiet till och med 1968, Ghana till och med 1960 och Oman från 1973, fast de
        # är egna länder de åren i Cliopatria (#644). Likaså Rhodesia 1967–1968 (#1332)
        ('(British Empire)', 'brittiska-imperiet', 'Brittiska imperiet', '#c2557a',
         {'homeland': ['Kingdom of Great Britain'], 'minus': ['Republic of Botswana', 'Ghana', 'Guyana', ('Sultanate of Oman', 1973),
                                                                         'Malawi', 'United Arab Emirates', 'Second Republic of Austria',
                                                                         'Lesotho', 'Solomon Islands', 'Republic of Fiji',
                                                                         'Commonwealth of The Bahamas', 'State of Qatar',
                                                                         'Republic of The Gambia', 'Sultanate of Brunei',
                                                                         'Kingdom of Bahrain', 'Republic of Cyprus', 'Malta',
                                                                         'Barbados', 'Commonwealth of Dominica', 'Saint Lucia',
                                                                         'Antigua and Barbuda', 'Saint Vincent', 'Grenada',
                                                                         'Seychelles', 'Rhodesia'],
          # Perioderna delas när öländerna blir egna länder i Cliopatria (Malta, Barbados och Antigua och Barbuda 1967,
          # Saint Vincent 1969, Grenada och Seychellerna 1976, Dominica och Saint Lucia 1979, Brunei 1987), annars slås
          # ändringen ihop med åren före. 1919: Cliopatria räknar norra Moçambique till imperiet bara 1918, och det
          # ska inte ligga kvar över Portugisiska imperiet 1919–1921 (#644). 1926, 1930, 1936, 1940 och 1944: Jaghbub är
          # italienskt från 1926, Kufra i Libyen brittiskt i Cliopatria till 1929, Sarratriangeln italiensk från 1936, Brittiska
          # Somaliland italienskt 1940, och Libyen räknas till imperiet från 1944; annars ligger imperiet över Italienska
          # kolonier i Afrika eller saknas i Libyen 1944 (#1330). 1924 (#2157): Cliopatria räknar Istanbul till imperiet 1920–1923
          # och till Turkiet från 1924, men skillnaden är under SPLIT_SHARE av imperiets yta, så formen från 1922 stod kvar till 1925
          # och Istanbul ritades i båda
          'splits': (1919, 1924, 1926, 1930, 1936, 1940, 1944, 1967, 1969, 1976, 1979, 1987)}),
    ]),
    # R2 Antiken (#68)
    # Mellersta riket (Q191324) lades till i #646 (DasKrokodils ja 2026-11-13); gruppens id står kvar så att länkar inte ändras
    'egypten': ('Egypten: gamla, mellersta och nya riket', 'Egypt: Old, Middle and New Kingdoms', [
        ('Old Kingdom of Egypt', 'egyptens-gamla-rike', 'Egyptens gamla rike', '#3aa0a8'),
        ('Middle Kingdom of Egypt', 'egyptens-mellersta-rike', 'Egyptens mellersta rike', '#3aa0a8'),
        ('New Kingdom of Egypt', 'egyptens-nya-rike', 'Egyptens nya rike', '#3aa0a8'),
    ]),
    'assyriska-riket': ('Assyriska riket', 'Assyria', [
        ('Assyria', 'assyrien', 'Assyrien', '#6170bd'),
        ('Neo-Assyrian Empire', 'nyassyriska-riket', 'Nyassyriska riket', '#6170bd'),
    ]),
    'nybabyloniska-riket': ('Nybabyloniska riket', 'Neo-Babylonian Empire', [
        ('Neo-Babylonian Empire', 'nybabyloniska-riket', 'Nybabyloniska riket', '#c7568a'),
    ]),
    'kartago': ('Kartago', 'Carthage', [
        ('Carthage', 'kartago', 'Kartago', '#7b5fc0'),
    ]),
    'seleukidriket': ('Seleukidriket', 'Seleucid Empire', [
        ('Seleucid Empire', 'seleukidriket', 'Seleukidriket', '#4aa8c8', {'wikidata': 'Q93180'}),
    ]),
    'partherriket': ('Partherriket', 'Parthian Empire', [
        ('Parthian Empire', 'partherriket', 'Partherriket', '#9a9433'),
    ]),
    'sasanidriket': ('Sasanidriket', 'Sasanian Empire', [
        ('Sasanian Empire', 'sasanidriket', 'Sasanidriket', '#3f9a5f', {'wikidata': 'Q83891'}),
    ]),
    'qinriket': ('Qin: staten och Qindynastin', 'Qin: the state and the Qin dynasty', [
        ('Qin', 'qin-staten', 'Staten Qin', '#5a7fc0', {'wikidata': 'Q34756'}),
        ('Qin Dynasty', 'qindynastin', 'Qindynastin', '#5a7fc0'),
    ]),
    'guptariket': ('Guptariket', 'Gupta Empire', [
        ('Gupta Empire', 'guptariket', 'Guptariket', '#d9a03a'),
    ]),
    'aksumriket': ('Aksumriket', 'Kingdom of Aksum', [
        ('Kingdom of Axum', 'aksumriket', 'Aksumriket', '#c06a9a'),
    ]),
    # R3 Medeltiden (#69)
    'umayyadkalifatet': ('Umayyadkalifatet', 'Umayyad Caliphate', [
        ('Umayyad Caliphate', 'umayyadkalifatet', 'Umayyadkalifatet', '#4e9a2e'),
    ]),
    'abbasidkalifatet': ('Abbasidkalifatet', 'Abbasid Caliphate', [
        ('Abbasid Caliphate', 'abbasidkalifatet', 'Abbasidkalifatet', '#2a6f97'),
        ('Abbasid Caliphate/Buyid Dynasty', 'abbasidkalifatet-buyiderna', 'Abbasidkalifatet under buyiderna', '#5b9bbd'),
    ]),
    'frankerriket': ('Frankerriket', 'Francia (Kingdom of the Franks)', [
        ('(Merovingian Empire)', 'merovingiska-riket', 'Frankerriket under merovingerna', '#3b62b0'),
        # Cliopatria anger merovingernas Q146246 också för karolingerna 718–989; Q31929 (Carolingian Empire) gäller bara
        # 800–843, så delen har inget id tills det avgjorts (#2005)
        ('(Carolingian Empire)', 'karolingiska-riket', 'Frankerriket under karolingerna', '#3b62b0', {'wikidata': None}),
    ]),
    'tysk-romerska-riket': ('Tysk-romerska riket', 'Holy Roman Empire', [
        ('(Holy Roman Empire)', 'tysk-romerska-riket', 'Tysk-romerska riket', '#d4a017'),
    ]),
    'tangdynastin': ('Tangdynastin', 'Tang dynasty', [
        ('Tang Dynasty', 'tangdynastin', 'Tangdynastin', '#a8323e'),
    ]),
    'songdynastin': ('Songdynastin', 'Song dynasty', [
        # Cliopatria anger hela Songdynastin (Q7462) för båda; Norra Song är Q319460 (960–1127) och Södra Song Q1147043
        # (1127–1279), kontrollerat mot Wikidata 2026-11-20 (#2005)
        ('Northern Song', 'norra-song', 'Norra Song', '#3fa38c', {'wikidata': 'Q319460'}),
        ('Southern Song', 'sodra-song', 'Södra Song', '#3fa38c', {'wikidata': 'Q1147043'}),
    ]),
    'khmerriket': ('Khmerriket', 'Khmer Empire', [
        ('Khmer Empire', 'khmerriket', 'Khmerriket', '#c46fb0'),
    ]),
    'ghanariket': ('Ghanariket', 'Ghana Empire', [
        ('Ghana Empire', 'ghanariket', 'Ghanariket', '#e08a2e'),
    ]),
    'maliriket': ('Maliriket', 'Mali Empire', [
        ('Mali Empire', 'maliriket', 'Maliriket', '#9c4a2e'),
    ]),
    'kievriket': ('Kievriket', "Kievan Rus'", [
        ("Kievan Rus'", 'kievriket', 'Kievriket', '#7fb0e0'),
    ]),
    'timuridriket': ('Timuridriket', 'Timurid Empire', [
        ('Timurid Empire', 'timuridriket', 'Timuridriket', '#4a5fc4'),
    ]),
    # R4 Tidigmodern tid (#70)
    'aztekriket': ('Aztekriket', 'Aztec Empire', [
        ('Tenochtitlan', 'tenochtitlan', 'Tenochtitlan', '#8f4a2a'),
        ('Aztec Triple Alliance', 'aztekiska-trippelalliansen', 'Aztekiska trippelalliansen', '#8f4a2a'),
    ]),
    # Texcoco (#1443, DasKrokodils svar A 2026-11-14): stadsstaten Tetzcoco, Cliopatria 1202–1428. Cliopatria länkar
    # förgreningssidan Q1178043; staten är Q2047652. Wikidatas svenska etikett är "Texcoco (altepetl)", med en förtydligande
    # parentes; namnet är "Texcoco" som i Aztekrikets faktaruta. Cliopatrias ytor för Texcoco och Tenochtitlan 1326–1428 ser
    # förväxlade ut (ingen av ytorna innehåller sin stad), men det är inte bevisat, så ytorna står kvar som i källan och
    # avvikelsen står i mapNote. Namnet matchas exakt, så "Puebloans - Aztec Regional System" kommer inte med
    'texcoco': ('Texcoco', 'Texcoco', [
        ('Texcoco', 'texcoco', 'Texcoco', '#a39a3c', {'en': 'Texcoco', 'wikidata': 'Q2047652'}),
    ]),
    'inkariket': ('Inkariket', 'Inca Empire', [
        # Amerika före 1429 (#556): Cliopatrias `Cuzco` är kungariket Cusco, inkarikets föregångare. Cliopatria
        # anger staden (Q5582862); kungariket är Q2314963, som saknar svensk etikett. Det svenska namnet följer svenska
        # Wikipedia ("kungariket Cusco", artikeln Inca Roca, #1702)
        ('Cuzco', 'kungariket-cusco', 'Kungariket Cusco', '#8a5a9e', {'en': 'Kingdom of Cusco', 'wikidata': 'Q2314963'}),
        ('Inca Empire', 'inkariket', 'Inkariket', '#8a5a9e'),
    ]),
    # Amerika före 1429 (#556, luckan ur #1388). Inte med, eftersom de inte är en stat och väntar på formatet i
    # #1300 (docs/beslut/2026-11-13-omraden-som-inte-ar-stat-1300.md): Olmec Civilization, Zapotec Civilization,
    # Mayan City-States, Later Mayan City-States, Classic Veracruz Culture, Puebloans, Teotihuacan (Q172613 är en
    # forntida stad) och Toltec (Q187897 är ett folk). Texcoco är med sedan #1443 (gruppen ovan).
    # Cliopatrias `Chimor` (911–1187) och `Chimu Empire` (1188–1481) är samma stat (båda Q581741) och slås ihop
    'chimor': ('Chimor', 'Chimor', [
        (['Chimor', 'Chimu Empire'], 'chimor', 'Chimor', '#c47a3d', {'en': 'Chimor'}),
    ]),
    # Cliopatria anger dagens delstat Michoacán (Q79861); staten är Q2605410. Svensk etikett saknas på Wikidata; det
    # svenska namnet är folkets namn (svenska Wikipedia, Mexikos historia: "purepecha") med -riket som Aztekriket (#1702)
    'purepecha': ('Purépechariket', 'Purépecha Empire', [
        ('Michoacán', 'purepecha', 'Purépechariket', '#5f7fc0', {'en': 'Purépecha Empire', 'wikidata': 'Q2605410'}),
    ]),
    'songhairiket': ('Songhairiket', 'Songhai Empire', [
        ('Songhai Empire', 'songhairiket', 'Songhairiket', '#7fae4a'),
    ]),
    # Afrika och danska kolonier (luckan ur #1388, 2026-11-13). Svenska namn är Wikidatas svenska etiketter, utom
    # Ashantiriket (etiketten är "Ashanti (stat)", med en förtydligande parentes; namnet är svenska Wikipedias
    # artikelnamn) och Sultanatet Sennar (svensk etikett saknas; namnet följer svenska Wikipedia, artikeln Alodia, #1702).
    'kongoriket': ('Kongoriket', 'Kingdom of Kongo', [
        ('Kingdom of Kongo', 'kongoriket', 'Kongoriket', '#b0703a', {'en': 'Kingdom of Kongo'}),
    ]),
    'funjsultanatet': ('Sultanatet Sennar', 'Funj Sultanate', [
        ('Funj Sultanate', 'funjsultanatet', 'Sultanatet Sennar', '#3a8a8a', {'en': 'Funj Sultanate'}),
    ]),
    'oyoriket': ('Oyoriket', 'Oyo Empire', [
        ('Oyo Empire', 'oyoriket', 'Oyoriket', '#a05a8a', {'en': 'Oyo Empire'}),
    ]),
    'ashantiriket': ('Ashantiriket', 'Ashanti Empire', [
        ('Ashanti Empire', 'ashantiriket', 'Ashantiriket', '#c09a2a', {'en': 'Ashanti Empire'}),
    ]),
    # Danska kolonier som egna grupper, inte som delar av Konungariket Danmark: inget beslut säger att Grönland eller
    # kolonierna ska ritas som en del av Danmarks kontur (#1264). Cliopatrias Danish India är 1757–1808 (Wikipedia:
    # 1620–1869), och Danish Gold Coast 1659–1852 (Wikipedia: 1658–1850). Kolonierna är 300–2 200 km² och visas
    # som punkter med namn (samma visning som de små staterna, #722); gränsen är fortfarande Cliopatrias.
    'gronland-koloni': ('Grönland', 'Greenland', [
        ('Greenland', 'gronland-koloni', 'Grönland', '#6a9ac0', {'en': 'Greenland'}),
    ]),
    'danska-indien': ('Danska Indien', 'Danish India', [
        ('Danish India', 'danska-indien', 'Danska Indien', '#c0505a', {'en': 'Danish India', 'point': True}),
    ]),
    'danska-guldkusten': ('Danska Guldkusten', 'Danish Gold Coast', [
        ('Danish Gold Coast', 'danska-guldkusten', 'Danska Guldkusten', '#c0505a', {'en': 'Danish Gold Coast', 'point': True}),
    ]),
    'mogulriket': ('Mogulriket', 'Mughal Empire', [
        ('Mughal Empire', 'mogulriket', 'Mogulriket', '#6b9e3a'),
    ]),
    'safavidriket': ('Safavidriket', 'Safavid Empire', [
        ('Safavid Dynasty', 'safavidriket', 'Safavidriket', '#3a86b0'),
    ]),
    'mingdynastin': ('Mingdynastin', 'Ming dynasty', [
        ('Ming Dynasty', 'mingdynastin', 'Mingdynastin', '#c4463c'),
        ('Southern Ming', 'sodra-ming', 'Södra Ming', '#c4463c'),
    ]),
    'qingdynastin': ('Qingdynastin', 'Qing dynasty', [
        ('Qing Dynasty', 'qingdynastin', 'Qingdynastin', '#d6a433'),
    ]),
    'spanska-imperiet': ('Spanska imperiet', 'Spanish Empire', [
        # Cliopatria räknar Dominikanska republiken till imperiet 1865, fast den är eget land det året (#644)
        ('(Spanish Empire)', 'spanska-imperiet', 'Spanska imperiet', '#d2602e',
         {'homeland': ['Kingdom of Spain', 'Iberian Union'], 'minus': [('Dominican Republic', 1865)]}),
    ]),
    'portugisiska-imperiet': ('Portugisiska imperiet', 'Portuguese Empire', [
        # 1911–1975 (#644): Cliopatrias Portuguese Republic (1911–1925) och Estado Novo (1926–1975) omfattar både
        # Portugal och kolonierna. Estado Novo 1979–2024 i Cliopatria är bara Cabinda, som också ligger i Angola, och
        # tas inte med. Guinea-Bissau (eget land från 1973 i Cliopatria) och Indien (Goa från 1961) klipps bort
        (['(Portuguese Empire)', 'Portuguese Republic', 'Estado Novo'], 'portugisiska-imperiet', 'Portugisiska imperiet',
         '#2e7d5b', {'homeland': ['Kingdom of Portugal', 'Portuguese Republic', 'Estado Novo'], 'years': (1502, 1975),
                     'wikidata': 'Q200464', 'minus': ['Republic of Guinea-Bissau', ('Republic of India', 1961)],
                     # Goa till Indien 1961 och Guinea-Bissau eget land 1973 är små ändringar som annars slås ihop
                     'splits': (1961, 1973)}),
    ]),
    'ryska-imperiet': ('Ryssland: tsardömet och kejsardömet', 'Russia: Tsardom and Empire', [
        ('Tsardom of Russia', 'ryska-tsardomet', 'Ryska tsardömet', '#7a5fa6'),
        ('Russian Empire', 'ryska-imperiet', 'Ryska imperiet', '#7a5fa6'),
    ]),
    # Cliopatria kallar Sverige "Swedish Empire" ända till 1814, men stormaktstiden slutade med freden i Nystad 1721
    # (wp-swedish-empire). Samma Cliopatria-post delas därför i två delar med olika namn (Rikards val A i #70).
    # Gruppen heter Sverige och börjar med medeltidens kungarike (#645, Rikards beslut 2026-11-07): Cliopatrias Kingdom of Sweden
    # finns 980–1401, 1502–1520 och 1526–1611 (Kalmarunionen 1402–1501 och 1521–1525, kontrollerat i #1264), samma post som
    # Sverige från 1905. Gruppens id står kvar, så att länkar och filnamn inte ändras.
    'svenska-stormaktsvaldet': ('Sverige', 'Sweden', [
        ('Kingdom of Sweden', 'sverige-medeltiden', 'Sverige', '#3d8fd1', {'years': (980, 1611), 'en': 'Sweden', 'wikidata': 'Q34'}),
        ('Swedish Empire', 'svenska-stormaktsvaldet', 'Svenska stormaktsväldet', '#3d8fd1', {'years': (1612, 1721)}),
        ('Swedish Empire', 'sverige-1722', 'Sverige', '#3d8fd1', {'years': (1722, 1814), 'en': 'Sweden', 'wikidata': 'Q34'}),
        # #556: unionen med Norge och Sverige efter 1905, så att gruppen går "och efter" (Kingdom of Sweden finns från 980 i Cliopatria)
        ('United Kingdoms of Sweden and Norway', 'sverige-norge', 'Sverige-Norge', '#3d8fd1', {'en': 'Sweden-Norway'}),
        ('Kingdom of Sweden', 'sverige-1905', 'Sverige', '#3d8fd1', {'years': (1905, 2024), 'en': 'Kingdom of Sweden'}),
    ]),
    'habsburgska-riket': ('Habsburgska riket', 'Habsburg Monarchy', [
        # Cliopatrias Q66504140 är en förgreningssida; Habsburgska monarkin är Q153136 (#2005)
        ('(Habsburg Monarchy)', 'habsburgska-riket', 'Habsburgska riket', '#a8475a', {'wikidata': 'Q153136'}),
        # Europa 1792–1870 (#2390): Cliopatria har Austrian Empire 1806–1867; Österrike-Ungern börjar 1868
        ('Austrian Empire', 'osterrikiska-kejsardomet', 'Österrikiska kejsardömet', '#a8475a'),
    ]),
    'tokugawa-japan': ('Tokugawa-Japan', 'Tokugawa Japan', [
        ('Tokugawa Shogunate', 'tokugawa-japan', 'Tokugawa-Japan', '#4b9fb0'),
    ]),
    # R5 Kolonialvälden och moderna imperier (#71)
    'franska-kolonialvaldet': ('Franska kolonialväldet', 'French colonial empire', [
        # Europa 1792–1870 (#2390): Frankrike hade ingen stat på kartan 1792–1814. Cliopatria har posterna (French First
        # Republic) 1792–1795, (French Directory) 1796–1799, (French Consulate) 1800–1804 och (First French Empire)
        # 1805–1814; de med parentes är rikets alla delar, de utan parentes (homeland) moderlandet. Cliopatria har en
        # post (French First Republic) också för 1791, då Kingdom of France fortfarande visas, därför years från 1792.
        ('(French First Republic)', 'frankrike-forsta-republiken', 'Frankrike (första republiken)', '#2f6fdc',
         {'years': (1792, 1795), 'homeland': ['French First Republic']}),
        ('(French Directory)', 'franska-direktoriet', 'Franska direktoriet', '#2f6fdc', {'homeland': ['French Directory']}),
        ('(French Consulate)', 'franska-konsulatet', 'Franska konsulatet', '#2f6fdc', {'homeland': ['French Consulate']}),
        ('(First French Empire)', 'forsta-franska-kejsardomet', 'Första franska kejsardömet', '#2f6fdc',
         {'homeland': ['First French Empire']}),
        # Cliopatrias Q207162 är Bourbonska restaurationen; Q70972 (Kungariket Frankrike, 987–1792 och 1814–1848) som
        # för Kingdom of France nedan (#2005)
        ('(Bourbon Kingdom of France)', 'frankrike-kungadomet', 'Frankrike (kungadömet)', '#2f6fdc',
         {'years': (1815, 1847), 'homeland': ['Bourbon Kingdom of France'], 'wikidata': 'Q70972'}),
        ('(French Second Republic)', 'frankrike-andra-republiken', 'Frankrike (andra republiken)', '#2f6fdc',
         {'homeland': ['French Second Republic']}),
        ('(Second French Empire)', 'andra-franska-kejsardomet', 'Andra franska kejsardömet', '#2f6fdc',
         {'homeland': ['Second French Empire']}),
        # Cliopatria räknar Saar till Frankrike till och med 1931; perioden delas 1932, annars ligger Saar kvar till 1939 (#1329)
        ('(French Third Republic)', 'frankrike-tredje-republiken', 'Frankrike (tredje republiken)', '#2f6fdc',
         # 1920 (#1330): gränsen mot Italienska Libyen ändras, annars ligger 1919 års gräns över Libyen 1920–1931
         # 1930 (#1755): Cliopatria lämnar den franska zonen i Rhenlandet 1930; utan delningen slogs 1930–1931 ihop med
         # åren före, och Pfalz ritades både som Frankrike och Weimarrepubliken
         {'homeland': ['French Third Republic'], 'splits': (1920, 1930, 1932)}),
        ('(Vichy France)', 'vichyregimen', 'Vichyregimen', '#2f6fdc', {'years': (1940, 1942), 'homeland': ['Vichy France']}),
        ('(French Fourth Republic)', 'frankrike-fjarde-republiken', 'Frankrike (fjärde republiken)', '#2f6fdc',
         {'homeland': ['French Fourth Republic']}),
    ]),
    'nederlandska-kolonialvaldet': ('Nederländska kolonialväldet', 'Dutch colonial empire', [
        ('(Dutch Republic)', 'nederlandska-republiken', 'Nederländska republiken', '#e0912c', {'homeland': ['Dutch Republic']}),
        ('(Batavian Republic)', 'bataviska-republiken', 'Bataviska republiken', '#e0912c', {'homeland': ['Batavian Republic']}),
        # Cliopatria räknar Luxemburg till Nederländerna till och med 1914, också efter 1890 då Luxemburg är eget land (#644)
        ('(Netherlands)', 'nederlanderna', 'Nederländerna', '#e0912c', {'years': (1811, 1949), 'homeland': ['Netherlands'],
                                                                         'minus': ['Luxembourg'], 'splits': (1890,)}),
    ]),
    # Europa 1792–1870 (#2390): Berlin och de tyska staterna hade ingen stat på kartan 1809–1870
    # Rättat i #2976 (docs/granskningar/2026-12-07-tyska-forbunden-mot-cliopatria.md): Cliopatrias polygoner för Rhenförbundet 1809–1814
    # och Tyska förbundet 1815–1867 är Preussens territorium (99,7 procent av Rhenförbundet 1811 ligger inom Preussens gräns 1806,
    # och Berlin, Königsberg och Breslau ligger inom dem), inte förbundens. Wikipedia: Preussen var inte medlem i Rhenförbundet, och
    # Tyska förbundet omfattade inte Östpreussen, Västpreussen och Posen utom 11 april 1848–30 maj 1851.
    # Rhenförbundet 1809–1813 byggs därför av medlemsstaternas egna poster i Cliopatria; Preussen får Cliopatrias polygon 1809–1813.
    # Tyska förbundet klipps med Cliopatrias egna gränser för provinserna: Östpreussen = Hertigdömet Preussens gräns, Västpreussen =
    # Preussens gräns 1772 minus 1771 (första delningen av Polen), Posen = Preussens gräns 1793 minus 1791 (andra delningen). Det som
    # klipps bort läggs till Preussen. Hamburg (medlem, egen post i Cliopatria) läggs till 1820–1867.
    'tyska-forbunden': ('Tyska förbunden', 'German confederations', [
        (RHENFORBUNDET_MEDLEMMAR, 'rhenforbundet', 'Rhenförbundet', '#7a5aa0', {'en': 'Confederation of the Rhine', 'years': (1809, 1813)}),
        ('German Confederation', 'tyska-forbundet', 'Tyska förbundet', '#7a5aa0',
         {'join': [('Free City of Hamburg', 1815, 1869)], 'splits': (1848, 1852), 'minusAt': [(EJ_I_FORBUNDET_AR, OSTRA_PROVINSER)]}),
        # Hamburg var medlem (Wikipedia, North German Confederation) och har egen post i Cliopatria 1866–1870
        ('North German Confederation', 'nordtyska-forbundet', 'Nordtyska förbundet', '#7a5aa0', {'join': [('Free City of Hamburg', 1866, 1870)]}),
    ]),
    'tyska-riket': ('Tyska riket', 'German Empire', [
        (['German Empire', 'German Africa'], 'tyska-riket', 'Tyska riket', '#7a5aa0', {'en': 'German Empire', 'homeland': ['German Empire']}),
    ]),
    # Tyskland 1920–1990 (#1329). Cliopatria har Weimar Republic till och med 1935 och Nazi Germany från 1936, men
    # Wikidata och Wikipedia låter Nazityskland börja 1933. Åren 1933–1935 ritas därför som Nazityskland med Cliopatrias
    # gräns för Weimarrepubliken (gränsen är densamma). 1945–1948 visar Cliopatria ockupationszonerna (USA, Storbritannien,
    # Frankrike och Sovjetunionen); Förbundsrepubliken börjar 1950 och DDR 1949 som i Cliopatria.
    'weimarrepubliken': ('Weimarrepubliken', 'Weimar Republic', [
        ('Weimar Republic', 'weimarrepubliken', 'Weimarrepubliken', '#8a78b0', {'en': 'Weimar Republic', 'years': (1920, 1932)}),
    ]),
    'nazityskland': ('Nazityskland', 'Nazi Germany', [
        (['Nazi Germany', 'Weimar Republic'], 'nazityskland', 'Nazityskland', '#5e5258', {'en': 'Nazi Germany', 'years': (1933, 1944)}),
    ]),
    'vasttyskland': ('Västtyskland', 'West Germany', [
        # Saarland hör till Förbundsrepubliken från 1958 i Cliopatria (1 januari 1957 enligt Wikipedia, #1706). Ändringen är
        # cirka 1 procent av ytan och slogs förut ihop med 1950–1957, så att Saarland saknades till 1990
        ('Federal Republic of Germany', 'vasttyskland', 'Västtyskland', '#c0a040', {'en': 'West Germany', 'splits': (1958,)}),
    ]),
    'osttyskland': ('Östtyskland', 'East Germany', [
        ('German Democratic Republic', 'osttyskland', 'Östtyskland', '#b0604a', {'en': 'East Germany'}),
    ]),
    'osterrike-ungern': ('Österrike-Ungern', 'Austria-Hungary', [
        ('Austria-Hungary', 'osterrike-ungern', 'Österrike-Ungern', '#b0902e'),
    ]),
    'japanska-imperiet': ('Japanska imperiet', 'Empire of Japan', [
        ('Empire of Japan', 'japanska-imperiet', 'Japanska imperiet', '#d8603e', {'homeland': []}),
    ]),
    'etiopiska-kejsardomet': ('Etiopiska kejsardömet', 'Ethiopian Empire', [
        (['Ethiopian Empire', 'Ethiopia'], 'etiopiska-kejsardomet', 'Etiopiska kejsardömet', '#4f9a45',
         {'en': 'Ethiopian Empire', 'years': (1272, 1974)}),
    ]),
    'sovjetunionen': ('Sovjetunionen', 'Soviet Union', [
        # Cliopatria räknar Litauen till Sovjetunionen till och med 1991, fast Litauen är eget land från 1990 (#644)
        # Perioden delas 1949, när DDR bildas, annars ligger den sovjetiska zonen kvar över DDR till 1952 (#1329)
        # och 1953, när Polen kommer med i Cliopatria, annars ligger Polen kvar i Sovjetunionen till 1989 (#1730)
        ('Union of Soviet Socialist Republics', 'sovjetunionen', 'Sovjetunionen', '#9a2a3a', {'minus': ['Republic of Lithuania'], 'splits': (1949, 1953, 1990)}),
    ]),
    # R6 Försvunna länder (#72). Österrike-Ungern och Sovjetunionen ovan hör också dit. Årtal, föregångare
    # och efterträdare (vanished) skrivs för hand i index.json och behålls, som facts.
    'kalmarunionen': ('Kalmarunionen', 'Kalmar Union', [
        # splits 1459: Holstein kommer med i Cliopatrias Kalmarunion (geografen, #1721)
        # splits 1475: Orkney och Shetland lämnar unionen i Cliopatria och hör till Kungariket Skottland från 1475 (#1721)
        ('(Kalmar Union)', 'kalmarunionen', 'Kalmarunionen', '#c84b4b', {'splits': (1459, 1475)}),
    ]),
    'preussen': ('Preussen', 'Prussia', [
        ('Duchy of Prussia', 'hertigdomet-preussen', 'Hertigdömet Preussen', '#4a6fa0'),
        ('Brandenburg-Prussia', 'brandenburg-preussen', 'Brandenburg-Preussen', '#4a6fa0', {'years': (1619, 1701)}),
        # Cliopatria har Kingdom of Prussia 1702–1808, 1814–1847 och 1863; 1809–1813 och 1815–1867 ritar Cliopatria Preussens
        # territorium som Rhenförbundet och Tyska förbundet (#2390, #2976, grupp tyska-forbunden)
        # #2976: Cliopatria ritar Preussen 1809–1813 under namnet Rhenförbundet och 1815–1867 under namnet Tyska förbundet; de delar av
        # Tyska förbundets polygon som ligger utanför förbundet (Östpreussen, Västpreussen och Posen) läggs till Preussen
        ('Kingdom of Prussia', 'kungariket-preussen', 'Kungariket Preussen', '#4a6fa0',
         {'years': (1702, 1870), 'addAt': [('Confederation of the Rhine', [(1809, 1813)], None),
                                           ('German Confederation', EJ_I_FORBUNDET_AR, OSTRA_PROVINSER)]}),
    ]),
    'jugoslavien': ('Jugoslavien', 'Yugoslavia', [
        # Cliopatria anger Q83286 (den socialistiska förbundsrepubliken) också för kungariket
        ('Yugoslavia', 'kungariket-jugoslavien', 'Jugoslavien', '#2d8fa8', {'wikidata': 'Q36704'}),
        ('Socialist Federal Republic of Yugoslavia', 'sfr-jugoslavien', 'Jugoslavien', '#2d8fa8'),
    ]),
    'tjeckoslovakien': ('Tjeckoslovakien', 'Czechoslovakia', [
        # Cliopatria ritar landet som Sovjetunionen 1969–1990 (#1332): där ritas Tjeckoslovakien med sin egen gräns 1968,
        # som är densamma som 1991 i Cliopatria (docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md). Likaså 1945–1946 (#1469):
        # där ritas landet med sin gräns 1947, som skiljer sig 0,1 procent från gränsen 1949–1952
        ('Czechoslovakia', 'tjeckoslovakien', 'Tjeckoslovakien', '#c06a3a',
         {'fill': [(1945, 1946, ('Czechoslovakia', 1947)), (1969, 1990, ('Czechoslovakia', 1968))]}),
    ]),
    'storcolombia': ('Storcolombia', 'Gran Colombia', [
        ('Gran Colombia', 'storcolombia', 'Storcolombia', '#d4b13a'),
    ]),
    'republiken-texas': ('Republiken Texas', 'Republic of Texas', [
        ('Republic of Texas', 'republiken-texas', 'Republiken Texas', '#8f5fbf'),
    ]),
    'kungariket-hawaii': ('Kungariket Hawaii', 'Hawaiian Kingdom', [
        ("Kingdom of Hawaï'i", 'kungariket-hawaii', 'Kungariket Hawaii', '#3fae7a', {'en': 'Hawaiian Kingdom'}),
    ]),
    # Saknas i Cliopatria (räknas till Tyska förbundet och Tyska riket). Utan gräns: en punkt (vanished.point i
    # index.json), och from/to är källornas årtal (vanished.founded/dissolved). Färgen står i inställningarna.
    'neutrala-moresnet': ('Neutrala Moresnet', 'Neutral Moresnet', [], {'color': '#e0a0c0'}),
    # Stater utan känd gräns (#2930, pilot #2931): en romb på huvudstaden (capitalPoint i index.json, handskrivet och bevarat via
    # KEEP), och from/to är källornas årtal (capitalPoint.founded/dissolved). Koordinat och årtal ur Wikidata (CC0). Färgen står här.
    'sultanatet-kilwa': ('Sultanatet Kilwa', 'Kilwa Sultanate', [], {'color': '#2f9aa8'}),
    'kungariket-benin': ('Kungariket Benin', 'Kingdom of Benin', [], {'color': '#d0603a'}),
    'jolof': ('Jolof', 'Jolof Empire', [], {'color': '#8a4aa8'}),
    'dahomey': ('Dahomey', 'Dahomey', [], {'color': '#3a5fc0'}),
    'kungariket-kaffa': ('Kungariket Kaffa', 'Kingdom of Kaffa', [], {'color': '#b04a7a'}),
    # Omgång 2 (#2983): Wikidatas århundraden (precision 7) räknas om enligt docs/beslut/2026-12-11-precision-7-beslutat-2983.md
    'sultanatet-mogadishu': ('Sultanatet Mogadishu', 'Sultanate of Mogadishu', [], {'color': '#4a9a6a'}),
    # R7 (#407): stater i Amerika som krigen och resorna behöver (inbördeskriget, Paraguaykriget, mexikanska revolutionen)
    'usa': ('USA', 'United States', [
        # Cliopatria räknar Japan till USA 1947–1966 och Okinawa till och med 2005, också de år då Japan är eget land
        # i Cliopatria (från 1953); de åren klipps Japan bort (#644). Likaså Västtyskland, som Cliopatria räknar till USA
        # 1947–1966 och som eget land från 1950 (#1329)
        ('United States of America', 'usa', 'USA', '#4a7ab8', {'en': 'United States', 'minus': ['Japan', 'Republic of the Philippines', 'Republic of Liberia', 'Palau',
                                                                                                    'Federal Republic of Germany', 'German Democratic Republic'],
                                                       # Liberia eget land 1848, Filippinerna 1947, Västtyskland 1950, Japan 1953, Okinawa till Japan 1973, Palau
                                                       # 1996 (Cliopatria)
                                                       'splits': (1848, 1947, 1949, 1950, 1953, 1973, 1996)}),
    ]),
    'amerikas-konfedererade-stater': ('Amerikas konfedererade stater', 'Confederate States of America', [
        ('Confederate States of America', 'amerikas-konfedererade-stater', 'Amerikas konfedererade stater', '#8c7f6a'),
    ]),
    'mexiko': ('Mexiko', 'Mexico', [
        ('First Mexican Empire', 'forsta-mexikanska-kejsardomet', 'Första mexikanska kejsardömet', '#2f9a74'),
        ('Federated Republic of Mexico', 'mexikanska-forbundsrepubliken', 'Mexikanska förbundsrepubliken', '#2f9a74',
         {'en': 'Mexican Federal Republic'}),
        ('Centralist Mexico', 'centralistiska-republiken-mexiko', 'Centralistiska republiken Mexiko', '#5aa88a',
         {'en': 'Centralist Republic of Mexico'}),
        ('Second Mexican Empire', 'andra-mexikanska-kejsardomet', 'Andra mexikanska kejsardömet', '#2f9a74'),
        # Cliopatria anger Q5062192 (centralistiska republiken) också för Mexiko från 1868
        ('Mexico', 'mexiko', 'Mexiko', '#2f9a74', {'wikidata': 'Q96'}),
    ]),
    'brasilien': ('Brasilien: kejsardömet och republiken', 'Brazil: the Empire and the Republic', [
        ('Empire of Brazil', 'kejsardomet-brasilien', 'Kejsardömet Brasilien', '#9ab83a'),
        # Cliopatria delar republiken i fyra poster efter styrelseskick; här en del
        (['Brazilian Republic', 'Unitary State of Brazil', 'Federated Republic of Brazil', 'Republic of Brazil'],
         'brasilien', 'Brasilien', '#9ab83a', {'en': 'Brazil'}),
    ]),
    'argentina': ('Argentina', 'Argentina', [
        # Cliopatria kallar landet Argentine Confederation ända till 1929; källorna säger att namnet Argentine Republic slogs fast 1860
        (['Argentine Confederation', 'Argentine Republic'], 'argentina', 'Argentina', '#6fb3d9', {'en': 'Argentina', 'wikidata': 'Q414'}),
    ]),
    'paraguay': ('Paraguay', 'Paraguay', [
        ('Paraguay', 'paraguay', 'Paraguay', '#c0504a'),
    ]),
    'uruguay': ('Uruguay', 'Uruguay', [
        ('Oriental Republic of Uruguay', 'uruguay', 'Uruguay', '#8a6fc4', {'en': 'Uruguay'}),
    ]),
    # R7 (#407), andra omgången: stater i Mellanöstern som krigen behöver (1948, 1967, 1973, Iran–Irak och Gulfkriget)
    'israel': ('Israel', 'Israel', [
        ('State of Israel', 'israel', 'Israel', '#7aa6e0', {'en': 'Israel'}),
    ]),
    # Staten Palestina (#644): finns inte i Cliopatria efter 1948. Gränsen kommer ur Natural Earth (DISPUTED) och
    # visas från Sveriges erkännande 30 oktober 2014 (Rikards beslut 2026-11-06). Cliopatria-namnet är None.
    'palestina': ('Palestina', 'Palestine', [
        (None, 'palestina', 'Palestina', '#2f9488', {'en': 'Palestine', 'wikidata': 'Q219060', 'years': (2014, 2024)}),
    ]),
    # Gruppen 'egypten' är det forntida Egypten (R2); det moderna Egypten från 1922 är en egen grupp
    'moderna-egypten': ('Egypten från 1922', 'Egypt since 1922', [
        ('Kingdom of Egypt', 'kungariket-egypten', 'Kungariket Egypten', '#c9a23a'),
        ('Republic of Egypt', 'republiken-egypten', 'Republiken Egypten', '#c9a23a'),
        # Cliopatria: Egypten och Syrien 1958–1966, sedan bara Egypten till 1972
        ('United Arab Republic', 'forenade-arabrepubliken', 'Förenade arabrepubliken', '#c9a23a'),
        ('Arab Republic of Egypt', 'arabrepubliken-egypten', 'Arabrepubliken Egypten', '#c9a23a'),
    ]),
    'syrien': ('Syrien', 'Syria', [
        # Cliopatria delar Syrien i fem poster efter styrelseskick och anger Q-id för partiet och för Baathregimen; här en del
        (['Second Syrian Republic', 'Republic of Syria', "Ba'athist Syria", "Arab Socialist Ba'ath Party", 'Syria'],
         'syrien', 'Syrien', '#b0485a', {'en': 'Syria', 'wikidata': 'Q858'}),
    ]),
    'jordanien': ('Jordanien', 'Jordan', [
        ('Kingdom of Jordan', 'jordanien', 'Jordanien', '#5aa860', {'en': 'Jordan'}),
    ]),
    'irak': ('Irak: kungariket och republiken', 'Iraq: the Kingdom and the Republic', [
        ('Kingdom of Iraq', 'kungariket-irak', 'Kungariket Irak', '#8a5fb0'),
        # Cliopatria ritar landet som USA 2006–2013 (#1332): där ritas Irak med sin egen gräns 2005, som är densamma som 2014
        (['Iraqi Republic', 'Republic of Iraq'], 'irak', 'Irak', '#8a5fb0', {'en': 'Iraq', 'fill': [(2006, 2013, ('Iraqi Republic', 2005))]}),
    ]),
    'iran': ('Iran: qajarerna, pahlavi och islamiska republiken', 'Iran: the Qajars, the Pahlavis and the Islamic Republic', [
        # Cliopatria anger dynastierna (Q189326, Q207991); delarna är staterna Qajar Iran (Q63158027, 1789–1925) och
        # Pahlavi Iran (Q107258515, 1925–1979), DasKrokodils ja 2026-11-20 (#2005)
        ('Qajar Dynasty', 'qajarernas-iran', 'Qajarernas Iran', '#d07a3a', {'en': 'Qajar Iran', 'wikidata': 'Q63158027'}),
        ('Pahlavi Dynasty', 'pahlavis-iran', 'Pahlavis Iran', '#d07a3a', {'en': 'Pahlavi Iran', 'wikidata': 'Q107258515'}),
        ('Islamic Republic of Iran', 'islamiska-republiken-iran', 'Islamiska republiken Iran', '#d07a3a'),
    ]),
    'kuwait': ('Kuwait', 'Kuwait', [
        # Cliopatria har emiratet 1757–1872 och från 1991 som Kuwait, och staten 1961–1989 som State of Kuwait
        # Cliopatria räknar landet till Irak 1990 (#1469): det året ritas Kuwait med sin gräns 1989, som är densamma som 1991
        (['Kuwait', 'State of Kuwait'], 'kuwait', 'Kuwait', '#a0507a',
         {'en': 'Kuwait', 'wikidata': 'Q817', 'fill': [(1990, 1990, ('State of Kuwait', 1989))]}),
    ]),
    # R7 (#407), tredje omgången: Sydasien (Bangladeshs befrielsekrig, det afghansk-marathiska kriget, Afghanistan 2001)
    'indien': ('Indien', 'India', [
        ('Republic of India', 'indien', 'Indien', '#e0a040', {'en': 'India'}),
    ]),
    'pakistan': ('Pakistan', 'Pakistan', [
        ('Islamic Republic of Pakistan', 'pakistan', 'Pakistan', '#3f8f4f', {'en': 'Pakistan'}),
    ]),
    'bangladesh': ('Bangladesh', 'Bangladesh', [
        ("People's Republic of Bangladesh", 'bangladesh', 'Bangladesh', '#c0504a', {'en': 'Bangladesh'}),
    ]),
    'afghanistan': ('Afghanistan: Durranis rike, emiratet, kungariket och republiken',
                    'Afghanistan: the Durrani Empire, the Emirate, the Kingdom and the Republic', [
        ('Durrani Empire', 'durranis-rike', 'Durranis rike', '#9a7a4a'),
        # Cliopatria kallar emiratet Durrani Dynasty 1840–1845
        (['Emirate of Afghanistan', 'Durrani Dynasty'], 'emiratet-afghanistan', 'Emiratet Afghanistan', '#9a7a4a',
         {'en': 'Emirate of Afghanistan', 'wikidata': 'Q1335260'}),
        ('Kingdom of Afghanistan', 'kungariket-afghanistan', 'Kungariket Afghanistan', '#9a7a4a'),
        # Cliopatria ritar delar av landet som Sovjetunionen 1979–1989 och hela eller delar av det som Mujahideen 1987–1995 och
        # Taliban 1996–2005 (#1332): de åren ritas Afghanistan med sin egen gräns 1978, som är densamma som 2006 i Cliopatria
        (['Republic of Afghanistan', 'Afghanistan'], 'afghanistan', 'Afghanistan', '#9a7a4a',
         {'en': 'Afghanistan', 'wikidata': 'Q889', 'fill': [(1979, 2005, ('Republic of Afghanistan', 1978))]}),
    ]),
    'marathariket': ('Marathariket', 'Maratha Empire', [
        ('Maratha Empire', 'marathariket', 'Marathariket', '#d06a2a'),
    ]),
    # R7 (#407), fjärde omgången: Östasien (Imjinkriget, Koreakriget, Vietnamkriget, Taipingupproret)
    'korea': ('Korea: Joseon och Koreanska kejsardömet', 'Korea: Joseon and the Korean Empire', [
        # Cliopatria anger Q28405 (Gojoseon) för Joseon
        ('Joseon', 'joseon', 'Joseon (Korea)', '#4a9ab0', {'en': 'Joseon', 'wikidata': 'Q28179'}),
        ('Korean Empire', 'koreanska-kejsardomet', 'Koreanska kejsardömet', '#4a9ab0'),
    ]),
    'nordkorea': ('Nordkorea', 'North Korea', [
        ("Democratic People's Republic of Korea", 'nordkorea', 'Nordkorea', '#b0404a', {'en': 'North Korea'}),
    ]),
    'sydkorea': ('Sydkorea', 'South Korea', [
        # Cliopatria anger Nordkoreas Q-id (Q423) också för Sydkorea
        ('Republic of Korea', 'sydkorea', 'Sydkorea', '#4a7ac0', {'en': 'South Korea', 'wikidata': 'Q884'}),
    ]),
    'vietnam': ('Vietnam: Nordvietnam och det enade Vietnam', 'Vietnam: North Vietnam and unified Vietnam', [
        ('Democratic Republic of Vietnam', 'nordvietnam', 'Nordvietnam', '#c04040', {'en': 'North Vietnam'}),
        ('Socialist Republic of Vietnam', 'vietnam', 'Vietnam', '#c04040', {'en': 'Vietnam'}),
    ]),
    'sydvietnam': ('Sydvietnam', 'South Vietnam', [
        # Cliopatria anger Nordvietnams Q-id (Q172640) också för Sydvietnam
        ('Republic of Vietnam', 'sydvietnam', 'Sydvietnam', '#d0b040', {'en': 'South Vietnam', 'wikidata': 'Q180573'}),
    ]),
    'taipingriket': ('Taipingriket', 'Taiping Heavenly Kingdom', [
        ('Taiping Heavenly Kingdom', 'taipingriket', 'Taipingriket', '#b06ab0'),
    ]),
    # R7 (#407), femte omgången: Afrika och Oceanien
    'nigeria': ('Nigeria', 'Nigeria', [
        ('Federal Republic of Nigeria', 'nigeria', 'Nigeria', '#3f9a5a', {'en': 'Nigeria'}),
    ]),
    # Belgiska Kongo (#1330). Cliopatrias Belgian Congo 1890–1959 är både Kongostaten (Wikidata 1885–1908) och kolonin
    # (Wikidata 15 november 1908–30 juni 1960), och från 1916 med Ruanda-Urundi (Wikidata 1922–1962). 1960–1962 är posten
    # bara Ruanda-Urundi. Delarna följer Wikidatas årtal på helt år; gränsen är Cliopatrias
    'belgiska-kongo': ('Belgiska Kongo', 'Belgian Congo', [
        ('Belgian Congo', 'kongostaten', 'Kongostaten', '#5a7aa8', {'en': 'Congo Free State', 'years': (1890, 1907), 'wikidata': 'Q76048'}),
        ('Belgian Congo', 'belgiska-kongo', 'Belgiska Kongo', '#5a7aa8', {'en': 'Belgian Congo', 'years': (1908, 1959)}),
        ('Belgian Congo', 'ruanda-urundi', 'Ruanda-Urundi', '#5a7aa8', {'en': 'Ruanda-Urundi', 'years': (1960, 1962), 'wikidata': 'Q590743'}),
    ]),
    # Italienska kolonier i Afrika (#1330, #1083). Cliopatrias Italian Africa 1890–1943 är en post för alla kolonierna. Den delas
    # i kolonierna med rutor (clip) som bara skiljer områden som inte hänger ihop (Libyen, Eritrea och Somaliland ligger
    # åtskilda av andra länder; ingen ny gräns ritas). Namn och årtal efter Wikidata: Italienska Eritrea 1890–1936, Italienska
    # Somaliland till 1936, Italienska Östafrika 1936–1941 (Etiopien, Eritrea och Somaliland) och Italienska Libyen till 1943.
    # Etiopien saknas 1936–1941 och kommer tillbaka 1942, som i Cliopatria. Ockupationsbeslutet 2026-11-13 gäller efter 1945
    'italienska-kolonier': ('Italienska kolonier i Afrika', 'Italian colonies in Africa', [
        ('Italian Africa', 'italienska-eritrea', 'Italienska Eritrea', '#6a9a58',
         {'en': 'Italian Eritrea', 'years': (1890, 1935), 'clip': (33, 12.2, 44, 19), 'wikidata': 'Q1232988'}),
        ('Italian Africa', 'italienska-somaliland', 'Italienska Somaliland', '#6a9a58',
         {'en': 'Italian Somaliland', 'years': (1890, 1935), 'clip': (40, -2, 52, 12.2), 'wikidata': 'Q319984'}),
        ('Italian Africa', 'italienska-ostafrika', 'Italienska Östafrika', '#6a9a58',
         {'en': 'Italian East Africa', 'years': (1936, 1941), 'clip': (33, -2, 52, 19), 'wikidata': 'Q328478'}),
        ('Italian Africa', 'italienska-libyen', 'Italienska Libyen', '#6a9a58',
         {'en': 'Italian Libya', 'years': (1912, 1943), 'clip': (9, 18, 26, 34), 'wikidata': 'Q284568'}),
    ]),
    'kongo-kinshasa': ('Kongo-Kinshasa', 'Democratic Republic of the Congo', [
        # Cliopatria: Democratic Republic of the Congo 1960–1972 och från 1996, Zaire 1973–1995
        (['Democratic Republic of the Congo', 'Zaire'], 'kongo-kinshasa', 'Kongo-Kinshasa', '#4a8ac0',
         {'en': 'Democratic Republic of the Congo', 'wikidata': 'Q974'}),
    ]),
    'rwanda': ('Rwanda', 'Rwanda', [
        ('Republic of Rwanda', 'rwanda', 'Rwanda', '#c08a3a', {'en': 'Rwanda'}),
    ]),
    'uganda': ('Uganda', 'Uganda', [
        ('Republic of Uganda', 'uganda', 'Uganda', '#a04a7a', {'en': 'Uganda'}),
    ]),
    'zululand': ('Zuluriket', 'Zulu Kingdom', [
        # Cliopatrias Q13558877 är en förgreningssida; Zuluriket är Q729768 (#2005)
        ('Zululand', 'zuluriket', 'Zuluriket', '#8a6a3a', {'en': 'Zulu Kingdom', 'wikidata': 'Q729768'}),
    ]),
    'australien': ('Australien', 'Australia', [
        ('Commonwealth of Australia', 'australien', 'Australien', '#d08a3a', {'en': 'Australia'}),
    ]),
    'nya-zeeland': ('Nya Zeeland', 'New Zealand', [
        ('New Zealand', 'nya-zeeland', 'Nya Zeeland', '#3a9a8a'),
    ]),
    'papua-nya-guinea': ('Papua Nya Guinea', 'Papua New Guinea', [
        ('Papua New Guinea', 'papua-nya-guinea', 'Papua Nya Guinea', '#a05a3a'),
    ]),
    # R7 (#407), sjätte omgången: Amerika (självständighetskrigen och Haitiska revolutionen)
    'kanada': ('Kanada', 'Canada', [
        ('Canada', 'kanada', 'Kanada', '#c04a4a'),
    ]),
    'chile': ('Chile', 'Chile', [
        ('Republic of Chile', 'chile', 'Chile', '#4a6ab0', {'en': 'Chile'}),
    ]),
    'peru': ('Peru', 'Peru', [
        ('Republic of Peru', 'peru', 'Peru', '#b04a5a', {'en': 'Peru'}),
    ]),
    'bolivia': ('Bolivia', 'Bolivia', [
        ('Bolivia', 'bolivia', 'Bolivia', '#5a9a4a'),
    ]),
    'colombia': ('Colombia: Nya Granada och republiken', 'Colombia: New Granada and the Republic', [
        # Cliopatrias Q1863715 är en förgreningssida; staten är Q2249661 (#2005). Wikidatas egna årtal för Q2249661 motsäger
        # varandra (beskrivningen 1810–1814, P571 "0181", P576 1816) och skiljer sig från Cliopatrias 1811–1821.
        # Källorna skiljer sig: posten saknar svensk etikett och har inga samstämmiga årtal; id:t är troligt, inte kontrollerat
        ('New Granada', 'forenade-provinserna-nya-granada', 'Förenade provinserna Nya Granada', '#d0a03a',
         {'en': 'United Provinces of New Granada', 'wikidata': 'Q2249661'}),
        ('Republic of New Granada', 'republiken-nya-granada', 'Republiken Nya Granada', '#d0a03a'),
        ('United States of Colombia', 'colombias-forenta-stater', 'Colombias förenta stater', '#d0a03a'),
        ('Republic of Colombia', 'colombia', 'Colombia', '#d0a03a', {'en': 'Colombia'}),
    ]),
    'venezuela': ('Venezuela', 'Venezuela', [
        (['Republic of Venezuela', 'Venezuela'], 'venezuela', 'Venezuela', '#8a4ab0', {'en': 'Venezuela', 'wikidata': 'Q717'}),
    ]),
    'ecuador': ('Ecuador', 'Ecuador', [
        ('Republic of Ecuador', 'ecuador', 'Ecuador', '#3a9ab0', {'en': 'Ecuador'}),
    ]),
    'haiti': ('Haiti', 'Haiti', [
        # Cliopatria: Haiti 1792–1802 (före självständigheten), Empire of Haiti 1805–1915 och Republic of Haiti från 1936
        # Cliopatria anger Q2006756 (Första kejsardömet Haiti, 1804–1806) för båda. Saint-Domingue får kolonin Q861551, troligt
        # men inte säkert eftersom delen gäller revolutionsåren (DasKrokodils ja 2026-11-20); Haiti 1805–1915 har inget id
        # tills det avgjorts (#2005)
        ('Haiti', 'saint-domingue', 'Saint-Domingue under revolutionen', '#3a5ab0',
         {'en': 'Saint-Domingue during the revolution', 'wikidata': 'Q861551'}),
        ('Empire of Haiti', 'haiti-1805', 'Haiti 1805–1915', '#3a5ab0', {'en': 'Haiti 1805–1915', 'wikidata': None}),
        ('Republic of Haiti', 'haiti', 'Haiti', '#3a5ab0', {'en': 'Haiti'}),
    ]),
    # R7 (#407), sjunde omgången: Europa (Rysslands invasion av Ukraina)
    'ukraina': ('Ukraina', 'Ukraine', [
        ('Ukraine', 'ukraina', 'Ukraina', '#e0c040', {'wikidata': 'Q212'}),
    ]),
    'ryska-federationen': ('Ryska federationen', 'Russian Federation', [
        ('Russian Federation', 'ryska-federationen', 'Ryska federationen', '#7a5fa6'),
    ]),
    # Global täckning, nutida stater, första omgången (#644): de tio största luckorna år 2024 enligt
    # tools/tackning_riken.py. Kartan före fakta: bara gränser och namn (svenska namn ur Wikidata), utom
    # noterna om omstridda gränser (docs/omstridda-granser.md).
    # Kina 1916–1929 (#1507, DasKrokodils beslut 2026-11-16, docs/beslut/2026-11-20-kina-1916-1929-1507.md): Cliopatrias
    # Empire of China 1916 (Yuan Shikais kejsardöme, Q175379; Wikidata 12 december 1915–22 mars 1916) är en egen del med
    # Cliopatrias gräns. Kuomintang 1917–1929 (partiet, Q31113) är ingen stat och ritas inte, så Kina står tomt de åren
    'kina': ('Kina', 'China', [
        ('Republic of China', 'republiken-kina', 'Republiken Kina', '#c8423c',
         {'en': 'Republic of China', 'wikidata': 'Q13426199', 'years': (1912, 1949)}),
        ('Empire of China', 'kejsardomet-kina', 'Kejsardömet Kina', '#c8423c', {'en': 'Empire of China', 'wikidata': 'Q175379'}),
        ("People's Republic of China", 'folkrepubliken-kina', 'Kina', '#c8423c', {'en': 'China'}),
    ]),
    # Taiwan (#644, Rikards svar 5): Cliopatrias Republiken Kina efter 1949, under namnet Taiwan som regeringen använder
    'taiwan': ('Taiwan', 'Taiwan', [
        ('Republic of China', 'taiwan', 'Taiwan', '#d9905a', {'en': 'Taiwan', 'wikidata': 'Q865', 'years': (1950, 2024)}),
    ]),
    'kazakstan': ('Kazakstan', 'Kazakhstan', [
        ('Kazakhstan', 'kazakstan', 'Kazakstan', '#4aa3c8', {'en': 'Kazakhstan'}),
    ]),
    'algeriet': ('Algeriet', 'Algeria', [
        ("People's Democratic Republic of Algeria", 'algeriet', 'Algeriet', '#3f9a5c', {'en': 'Algeria'}),
    ]),
    # Cliopatria anger Q350186 (Kristofer II av Danmark) för Danmark; rätt id är Q35
    'danmark': ('Danmark', 'Denmark', [
        ('Denmark', 'danmark', 'Danmark', '#c0504d', {'en': 'Denmark', 'wikidata': 'Q35'}),
    ]),
    'indonesien': ('Indonesien', 'Indonesia', [
        ('Republic of Indonesia', 'indonesien', 'Indonesien', '#b04a7a', {'en': 'Indonesia'}),
    ]),
    'saudiarabien': ('Saudiarabien', 'Saudi Arabia', [
        ('Kingdom of Hejaz and Nejd', 'hijaz-och-najd', 'Kungariket Hijaz och Najd', '#8a7a2f',
         {'en': 'Kingdom of Nejd and Hejaz', 'wikidata': 'Q1756546'}),
        ('Kingdom of Saudi Arabia', 'saudiarabien', 'Saudiarabien', '#8a7a2f', {'en': 'Saudi Arabia'}),
    ]),
    # Sydsudan blev självständigt 9 juli 2011 (FN, un-member-south-sudan), men Cliopatria räknar Sydsudan till Sudan till och med
    # 2013 och har South Sudan först från 2014 (#1534). Åren 2011–2013 får Sudan sin egen gräns i Cliopatria 2014 och Sydsudan
    # sin gräns 2014 (fill), så att gränsen mellan länderna är densamma som 2014
    'sudan': ('Sudan', 'Sudan', [
        ('Republic of Sudan', 'sudan', 'Sudan', '#a0703a', {'en': 'Sudan', 'fill': [(2011, 2013, ('Republic of Sudan', 2014))]}),
    ]),
    # Cliopatria anger Q17435890 (Libyens historia under Gaddafi) för Libyska arabrepubliken; delen får Q1016
    'libyen': ('Libyen', 'Libya', [
        ('Kingdom of Libya', 'kungariket-libyen', 'Kungariket Libyen', '#5f7fb0', {'en': 'Kingdom of Libya'}),
        (['Libyan Arab Republic', 'State of Libya'], 'libyen', 'Libyen', '#5f7fb0', {'en': 'Libya', 'wikidata': 'Q1016'}),
    ]),
    # Bogd Khanate (#1331): Cliopatrias Great Mongol State 1912–1925, med Wikidatas id (Cliopatria anger Q7313, Yuandynastin).
    # Före 1945 följer kartan Cliopatria (docs/omstridda-granser.md); att staten knappt erkändes står i rutan Om kartan
    'mongoliet': ('Mongoliet', 'Mongolia', [
        ('Great Mongol State', 'bogd-khanate', 'Bogd Khanate', '#3a6fb0', {'en': 'Bogd Khanate of Mongolia', 'wikidata': 'Q2475921'}),
        ("Mongolian People's Republic", 'mongoliska-folkrepubliken', 'Mongoliska folkrepubliken', '#3a6fb0',
         {'en': "Mongolian People's Republic"}),
        ('Mongolia', 'mongoliet', 'Mongoliet', '#3a6fb0', {'en': 'Mongolia'}),
    ]),
    'tchad': ('Tchad', 'Chad', [
        ('Republic of Chad', 'tchad', 'Tchad', '#c9a050', {'en': 'Chad'}),
    ]),
    # Nutida stater, andra omgången (#644): nästa elva luckor år 2024 enligt tools/tackning_riken.py
    'angola': ('Angola', 'Angola', [
        ("People's Republic of Angola", 'angola', 'Angola', '#c05050', {'en': 'Angola'}),
    ]),
    # Cliopatria anger Q216632 (Malifederationen, 1959–1960) för Mali; rätt id är Q912
    'mali': ('Mali', 'Mali', [
        ('Mali Federation', 'mali', 'Mali', '#d4a24a', {'en': 'Mali', 'wikidata': 'Q912'}),
    ]),
    'sydafrika': ('Sydafrika', 'South Africa', [
        ('South Africa', 'sydafrika', 'Sydafrika', '#4f8a5a', {'en': 'South Africa'}),
    ]),
    'niger': ('Niger', 'Niger', [
        ('Republic of the Niger', 'niger', 'Niger', '#b0603a', {'en': 'Niger'}),
    ]),
    'mauretanien': ('Mauretanien', 'Mauritania', [
        ('Mauritania', 'mauretanien', 'Mauretanien', '#a86a9a', {'en': 'Mauritania'}),
    ]),
    'tanzania': ('Tanzania', 'Tanzania', [
        ('Tanzania', 'tanzania', 'Tanzania', '#5aa070', {'en': 'Tanzania'}),
    ]),
    'namibia': ('Namibia', 'Namibia', [
        ('Namibia', 'namibia', 'Namibia', '#5a9ab0', {'en': 'Namibia'}),
    ]),
    'mocambique': ('Moçambique', 'Mozambique', [
        ('Mozambique', 'mocambique', 'Moçambique', '#d0a040', {'en': 'Mozambique'}),
    ]),
    'turkiet': ('Turkiet', 'Turkey', [
        ('Republic of Turkey', 'turkiet', 'Turkiet', '#4a8ab0', {'en': 'Turkey'}),
    ]),
    'zambia': ('Zambia', 'Zambia', [
        ('Zambia', 'zambia', 'Zambia', '#8a6ab0', {'en': 'Zambia'}),
    ]),
    # Frankrike efter kolonialväldet (som slutar 1957 i gruppen franska-kolonialvaldet)
    'frankrike': ('Frankrike', 'France', [
        # Cliopatria räknar Algeriet, Djibouti och Kap Verde till Femte republiken 1961–2023, också de år då de är egna stater i
        # Cliopatria. Perioden delas när Kap Verde blir självständigt (1976), annars slås ändringen ihop med 1963–1975
        ('French Fifth Republic', 'femte-republiken', 'Frankrike', '#3a5fa0',
         {'en': 'France', 'minus': ["People's Democratic Republic of Algeria", 'Republic of Djibouti', 'Republic of Cabo Verde'],
          'splits': (1976,)}),
    ]),
    # Nutida stater, tredje omgången (#644). Spanien, Norge, Japan och Marocko väntar: de överlappar riken vi har
    # (Spanska imperiet, Sverige-Norge, Japanska imperiet) eller behöver noten om Västsahara
    'myanmar': ('Myanmar', 'Myanmar', [
        (['Burma', 'Union of Myanmar'], 'myanmar', 'Myanmar', '#a8649a', {'en': 'Myanmar', 'wikidata': 'Q836', 'years': (1948, 2024)}),
    ]),
    'somalia': ('Somalia', 'Somalia', [
        ('Federal Republic of Somalia', 'somalia', 'Somalia', '#4a90c0', {'en': 'Somalia'}),
    ]),
    'centralafrikanska-republiken': ('Centralafrikanska republiken', 'Central African Republic', [
        ('Central African Republic', 'centralafrikanska-republiken', 'Centralafrikanska republiken', '#7aa04a',
         {'en': 'Central African Republic'}),
    ]),
    'madagaskar': ('Madagaskar', 'Madagascar', [
        ('Madagascar', 'madagaskar', 'Madagaskar', '#9a6ab0', {'en': 'Madagascar'}),
    ]),
    'sydsudan': ('Sydsudan', 'South Sudan', [
        ('South Sudan', 'sydsudan', 'Sydsudan', '#c06a8a', {'en': 'South Sudan', 'fill': [(2011, 2013, ('South Sudan', 2014))]}),
    ]),
    'kenya': ('Kenya', 'Kenya', [
        ('Republic of Kenya', 'kenya', 'Kenya', '#b05050', {'en': 'Kenya'}),
    ]),
    'botswana': ('Botswana', 'Botswana', [
        ('Republic of Botswana', 'botswana', 'Botswana', '#d07a5a', {'en': 'Botswana'}),
    ]),
    # Siam före 1932 (#1330): Cliopatrias Rattanakosin Kingdom 1783–1931. Wikidata saknar svensk etikett; svenska Wikipedia
    # kallar landet Siam, och engelska Wikipedia säger att riket kallades Kingdom of Siam efter 1855
    'thailand': ('Thailand', 'Thailand', [
        ('Rattanakosin Kingdom', 'siam', 'Siam', '#4f9a9a', {'en': 'Siam'}),
        ('Kingdom of Thailand', 'thailand', 'Thailand', '#4f9a9a', {'en': 'Thailand'}),
    ]),
    'turkmenistan': ('Turkmenistan', 'Turkmenistan', [
        ('Turkmenistan', 'turkmenistan', 'Turkmenistan', '#9ab04a', {'en': 'Turkmenistan'}),
    ]),
    'kamerun': ('Kamerun', 'Cameroon', [
        ('Republic of Cameroon', 'kamerun', 'Kamerun', '#c05a3a', {'en': 'Cameroon'}),
    ]),
    # Nutida stater, fjärde omgången (#644). Spanien börjar 1932 (Spanska imperiet slutar 1931), Norge 1905
    # (unionen med Sverige slutar 1904) och Japan 1953 (Japanska imperiet slutar 1945; Cliopatria saknar 1946–1952)
    'spanien': ('Spanien', 'Spain', [
        ('Second Spanish Republic', 'andra-spanska-republiken', 'Andra spanska republiken', '#d07a3a', {'en': 'Second Spanish Republic'}),
        ('Francoist Spain', 'spanien-under-franco', 'Spanien under Franco', '#d07a3a',
         {'en': 'Francoist Spain', 'minus': ['Equatorial Guinea']}),
        ('Kingdom of Spain', 'spanien', 'Spanien', '#d07a3a', {'en': 'Spain', 'years': (1976, 2024)}),
    ]),
    # Cliopatria anger Q199841 (Sydjemen) för Jemen; rätt id är Q805. Nordjemen och Sydjemen 1919–1989 (#1332):
    # Cliopatrias "North Yemen" (1919–1989) delas vid revolutionen 1962 i kungariket och Arabrepubliken
    'jemen': ('Jemen', 'Yemen', [
        ('North Yemen', 'kungariket-jemen', 'Kungariket Jemen', '#4a8aa0',
         {'en': 'Kingdom of Yemen', 'wikidata': 'Q580188', 'years': (1919, 1961)}),
        ('North Yemen', 'arabrepubliken-jemen', 'Arabrepubliken Jemen', '#4a8aa0',
         {'en': 'Yemen Arab Republic', 'wikidata': 'Q267584', 'years': (1962, 1989)}),
        ("People's Democratic Republic of Yemen", 'sydjemen', 'Sydjemen', '#a0704a', {'en': 'South Yemen'}),
        ('Republic of Yemen', 'jemen', 'Jemen', '#4a8aa0', {'en': 'Yemen', 'wikidata': 'Q805'}),
    ]),
    # Norge 1814 (#1466, DasKrokodils ja 2026-11-14): Cliopatrias Kingdom of Norway 1814 är en egen kort period;
    # 1815–1904 är Norge en del av Sverige-Norge (gruppen svenska-stormaktsvaldet)
    'norge': ('Norge', 'Norway', [
        ('Kingdom of Norway', 'norge', 'Norge', '#2f8f7a', {'en': 'Norway', 'years': (1814, 2024)}),
    ]),
    'uzbekistan': ('Uzbekistan', 'Uzbekistan', [
        ('Republic of Uzbekistan', 'uzbekistan', 'Uzbekistan', '#c0705a', {'en': 'Uzbekistan'}),
    ]),
    # Cliopatria anger Q188712 (Kejsardömet Japan) för Japan efter 1953; rätt id är Q17
    'japan': ('Japan', 'Japan', [
        ('Japan', 'japan', 'Japan', '#e07a8a', {'en': 'Japan', 'wikidata': 'Q17'}),
    ]),
    # Marocko 1670–1911 och från 1956; däremellan ingår landet i franska kolonialväldet. Västsahara hör inte till
    # Marocko i Cliopatria, vilket stämmer med att Sverige inte har uttalat vem området tillhör (docs/omstridda-granser.md)
    'marocko': ('Marocko', 'Morocco', [
        ('Morocco', 'marocko', 'Marocko', '#b0503a', {'en': 'Morocco'}),
    ]),
    # Rhodesia och Zimbabwe-Rhodesia (#1332). Cliopatria har Zimbabwe-Rhodesia 1979–1982; källorna låter Zimbabwe börja
    # 18 april 1980, så Zimbabwe ritas 1980–1982 med Zimbabwe-Rhodesias gräns, som är densamma som Zimbabwes 1983
    'zimbabwe': ('Zimbabwe', 'Zimbabwe', [
        ('Rhodesia', 'rhodesia', 'Rhodesia', '#9a4a6a', {'en': 'Rhodesia'}),
        ('Zimbabwe Rhodesia', 'zimbabwe-rhodesia', 'Zimbabwe-Rhodesia', '#9a4a6a', {'en': 'Zimbabwe Rhodesia', 'years': (1979, 1979)}),
        ('Republic of Zimbabwe', 'zimbabwe', 'Zimbabwe', '#9a4a6a', {'en': 'Zimbabwe', 'fill': [(1980, 1982, ('Zimbabwe Rhodesia', 1979))]}),
    ]),
    'tyskland': ('Tyskland', 'Germany', [
        ('Federated Republic of Germany', 'tyskland', 'Tyskland', '#c8b04a', {'en': 'Germany'}),
    ]),
    'malaysia': ('Malaysia', 'Malaysia', [
        # Cliopatria har Singapore i Malaysia 1963–1966; perioden delas 1967, annars slås den ihop med åren efter
        ('Malaysia', 'malaysia', 'Malaysia', '#d08a4a', {'en': 'Malaysia', 'splits': (1967,)}),
    ]),
    # Cliopatria anger Q974 (Kongo-Kinshasa) för Kongo-Brazzaville; rätt id är Q971
    'kongo-brazzaville': ('Kongo-Brazzaville', 'Republic of the Congo', [
        ('Republic of the Congo', 'kongo-brazzaville', 'Kongo-Brazzaville', '#c07aa0', {'en': 'Republic of the Congo', 'wikidata': 'Q971'}),
    ]),
    # Nutida stater, femte omgången (#644). Storbritannien väntar: det är moderlandet i Brittiska imperiet
    'filippinerna': ('Filippinerna', 'Philippines', [
        ('Republic of the Philippines', 'filippinerna', 'Filippinerna', '#5a8ac8', {'en': 'Philippines'}),
    ]),
    'finland': ('Finland', 'Finland', [
        ('Republic of Finland', 'finland', 'Finland', '#d0708a', {'en': 'Finland'}),
    ]),
    'elfenbenskusten': ('Elfenbenskusten', 'Ivory Coast', [
        ("Republic of Côte d'Ivoire", 'elfenbenskusten', 'Elfenbenskusten', '#5aa06a', {'en': 'Ivory Coast'}),
    ]),
    # Fria staden Danzig 1920–1939 (#1746): under Nationernas förbunds skydd från 15 november 1920 till annekteringen
    # 1 september 1939 (Wikidata Q216173, en.wikipedia "Free City of Danzig"). Cliopatrias post har också fristaden under
    # Napoleon 1809–1811, som inte är med, och räknar Memelområdet dit 1919–1935 (borttaget i DISPUTED)
    'fria-staden-danzig': ('Fria staden Danzig', 'Free City of Danzig', [
        ('Free City of Danzig', 'fria-staden-danzig', 'Fria staden Danzig', '#b8864a',
         {'en': 'Free City of Danzig', 'wikidata': 'Q216173', 'years': (1920, 1939)}),
    ]),
    # Cliopatria saknar Polen 1940–1952; 1945–1952 visas Polen med gränsen 1953 (#1730)
    'polen': ('Polen', 'Poland', [
        ('Second Polish Republic', 'andra-polska-republiken', 'Andra polska republiken', '#c04050', {'en': 'Second Polish Republic'}),
        # 1945–1952 med gränsen 1953 (#1730, #1332): Cliopatria räknar landet till Sovjetunionen de åren
        ('Republic of Poland', 'polen', 'Polen', '#c04050', {'en': 'Poland', 'fill': [(1945, 1952, ('Republic of Poland', 1953))]}),
    ]),
    # Oman 1744–1899 och från 1973, Muskat och Oman 1900–1955. Cliopatria saknar Muskat och Oman 1947–1955 och har i
    # stället en post "Qatar Protectorate" med exakt samma gräns som Muskat och Oman 1946; de åren ritas Muskat och Oman
    # med sin egen gräns 1946 (#1332). Från 1956 till 1972 räknar Cliopatria landet till Brittiska imperiet
    'oman': ('Oman', 'Oman', [
        ('Sultanate of Oman', 'oman', 'Oman', '#c07a5a', {'en': 'Oman'}),
        ('Sultanate of Muscat and Oman', 'muskat-och-oman', 'Muskat och Oman', '#c07a5a',
         {'en': 'Muscat and Oman', 'fill': [(1947, 1955, ('Sultanate of Muscat and Oman', 1946))]}),
    ]),
    # Cliopatrias "Kingdom of Italy" har också med det medeltida kungariket (936–969); här bara 1862–1945
    'italien': ('Italien', 'Italy', [
        ('Kingdom of Italy', 'kungariket-italien', 'Kungariket Italien', '#4aa070', {'en': 'Kingdom of Italy', 'years': (1862, 1945)}),
        ('Republic of Italy', 'italien', 'Italien', '#4aa070', {'en': 'Italy'}),
    ]),
    'burkina-faso': ('Burkina Faso', 'Burkina Faso', [
        ('Burkina Faso', 'burkina-faso', 'Burkina Faso', '#3a8ab0', {'en': 'Burkina Faso'}),
    ]),
    'gabon': ('Gabon', 'Gabon', [
        ('Gabon', 'gabon', 'Gabon', '#4aa0a0', {'en': 'Gabon'}),
    ]),
    # Cliopatria anger Q983 (Ekvatorialguinea) för Guinea; rätt id är Q1006
    'guinea': ('Guinea', 'Guinea', [
        ('Guinea', 'guinea', 'Guinea', '#a07ac0', {'en': 'Guinea', 'wikidata': 'Q1006'}),
    ]),
    'ghana': ('Ghana', 'Ghana', [
        ('Ghana', 'ghana', 'Ghana', '#c05a5a', {'en': 'Ghana'}),
    ]),
    # Nutida stater, sjätte omgången (#644)
    # Cliopatria anger Q203493 (Kungariket Rumänien) också för Rumänien efter 1989; rätt id är Q218
    'rumanien': ('Rumänien', 'Romania', [
        # Cliopatria räknar landet till Sovjetunionen 1945–1946 (#1469): de åren ritas landet med sin gräns 1947, som är densamma som
        # 1948–1986 (docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md)
        ('Kingdom of Romania', 'kungariket-rumanien', 'Kungariket Rumänien', '#3a8a9a',
         {'en': 'Kingdom of Romania', 'fill': [(1945, 1946, ('Kingdom of Romania', 1947))]}),
        ('Socialist Republic of Romania', 'socialistiska-republiken-rumanien', 'Socialistiska republiken Rumänien', '#3a8a9a',
         {'en': 'Socialist Republic of Romania'}),
        ('Romania', 'rumanien', 'Rumänien', '#3a8a9a', {'en': 'Romania', 'wikidata': 'Q218'}),
    ]),
    'laos': ('Laos', 'Laos', [
        ('Kingdom of Laos', 'kungariket-laos', 'Kungariket Laos', '#4a9ad0', {'en': 'Kingdom of Laos'}),
        ('Communist Laos', 'laos', 'Laos', '#4a9ad0', {'en': 'Laos'}),
    ]),
    'guyana': ('Guyana', 'Guyana', [
        ('Guyana', 'guyana', 'Guyana', '#4aa06a', {'en': 'Guyana'}),
    ]),
    'belarus': ('Belarus', 'Belarus', [
        ('Republic of Belarus', 'belarus', 'Belarus', '#b0603a', {'en': 'Belarus'}),
    ]),
    'senegal': ('Senegal', 'Senegal', [
        ('Republic of Senegal', 'senegal', 'Senegal', '#3a9a7a', {'en': 'Senegal'}),
    ]),
    'kirgizistan': ('Kirgizistan', 'Kyrgyzstan', [
        ('Kyrgyzstan', 'kirgizistan', 'Kirgizistan', '#c04a6a', {'en': 'Kyrgyzstan'}),
    ]),
    # Kungariket Kambodja 1956–1975 och från 1996; däremellan Cliopatrias Röda khmererna och Folkrepubliken Kampuchea
    'kambodja': ('Kambodja', 'Cambodia', [
        ('Kingdom of Cambodia', 'kambodja', 'Kambodja', '#7a6ab0', {'en': 'Cambodia'}),
        ('Khmer Rouge', 'roda-khmererna', 'Röda khmererna', '#7a6ab0', {'en': 'Khmer Rouge'}),
        ("People's Republic of Kampuchea", 'folkrepubliken-kampuchea', 'Folkrepubliken Kampuchea', '#7a6ab0',
         {'en': "People's Republic of Kampuchea"}),
    ]),
    'tunisien': ('Tunisien', 'Tunisia', [
        ('Republic of Tunisia', 'tunisien', 'Tunisien', '#c06a3a', {'en': 'Tunisia'}),
    ]),
    'nepal': ('Nepal', 'Nepal', [
        ('Nepal', 'nepal', 'Nepal', '#8a5ab0', {'en': 'Nepal'}),
    ]),
    # Surinam före 1976 (#1332): Cliopatria räknar Surinam 1820–1975 till posten "Netherlands Antilles", vars del på
    # fastlandet har samma gräns som Surinam 1976. De åren ritas Surinam med gränsen 1976: kolonin till 1954 och landet
    # inom kungariket Nederländerna från stadgan i december 1954 till självständigheten 25 november 1975
    'surinam': ('Surinam', 'Suriname', [
        ('Republic of Suriname', 'kolonin-surinam', 'Kolonin Surinam', '#c0703a',
         {'en': 'Surinam (Dutch colony)', 'wikidata': 'Q7646305', 'fill': [(1820, 1954, ('Republic of Suriname', 1976))],
          'years': (1820, 1954)}),
        ('Republic of Suriname', 'surinam-i-kungariket', 'Surinam inom kungariket Nederländerna', '#c0703a',
         {'en': 'Suriname in the Kingdom of the Netherlands', 'wikidata': 'Q19901436', 'years': (1955, 1975),
          'fill': [(1955, 1975, ('Republic of Suriname', 1976))]}),
        ('Republic of Suriname', 'surinam', 'Surinam', '#c0703a', {'en': 'Suriname'}),
    ]),
    # Nutida stater, sjunde omgången (#644)
    'tadzjikistan': ('Tadzjikistan', 'Tajikistan', [
        ('Republic of Tajikistan', 'tadzjikistan', 'Tadzjikistan', '#5a9ac0', {'en': 'Tajikistan'}),
    ]),
    'nicaragua': ('Nicaragua', 'Nicaragua', [
        ('Republic of Nicaragua', 'nicaragua', 'Nicaragua', '#4a8ab0', {'en': 'Nicaragua'}),
    ]),
    'eritrea': ('Eritrea', 'Eritrea', [
        ('State of Eritrea', 'eritrea', 'Eritrea', '#6aa04a', {'en': 'Eritrea'}),
    ]),
    'kuba': ('Kuba', 'Cuba', [
        (['Republic of Cuba', 'Communist Cuba'], 'kuba', 'Kuba', '#c05050', {'en': 'Cuba', 'wikidata': 'Q241'}),
    ]),
    # Cliopatria kallar Grekland 1822–1940 "First Hellenic Republic", fast Wikidata bara använder namnet för 1822–1833;
    # posterna slås därför ihop till Grekland (Q41)
    'grekland': ('Grekland', 'Greece', [
        (['First Hellenic Republic', 'Kingdom of Greece', 'Greek junta', 'Third Hellenic Republic'], 'grekland', 'Grekland',
         '#b05a8a', {'en': 'Greece', 'wikidata': 'Q41'}),
    ]),
    'benin': ('Benin', 'Benin', [
        ('Republic of Benin', 'benin', 'Benin', '#c08a3a', {'en': 'Benin'}),
    ]),
    'honduras': ('Honduras', 'Honduras', [
        ('Honduras', 'honduras', 'Honduras', '#c0704a', {'en': 'Honduras'}),
    ]),
    'island': ('Island', 'Iceland', [
        ('Kingdom of Iceland', 'kungariket-island', 'Kungariket Island', '#5a8ab0', {'en': 'Kingdom of Iceland'}),
        ('Republic of Iceland', 'island', 'Island', '#5a8ab0', {'en': 'Iceland'}),
    ]),
    # Cliopatria kallar Bulgarien 1880–1944 "Principality of Bulgaria" (furstendömet fanns till 1908 enligt Wikidata),
    # och anger folkrepublikens id också för republiken; posterna slås ihop till Bulgarien (Q219)
    'bulgarien': ('Bulgarien', 'Bulgaria', [
        (['Principality of Bulgaria', 'Kingdom of Bulgaria', "People's Republic of Bulgaria", 'Republic of Bulgaria'],
         'bulgarien', 'Bulgarien', '#4aa070', {'en': 'Bulgaria', 'wikidata': 'Q219',
                                               # Cliopatria räknar landet till Sovjetunionen 1945–1946 (#1469): de åren ritas landet
                                               # med sin gräns 1948, som är densamma som 1949–1991 (gränsen 1947 skiljer sig
                                               # 0,7 procent längs gränsen mot Grekland och används inte). splits 1947: perioden
                                               # 1947–2024 har kvar gränsen 1947 som förut
                                               'fill': [(1945, 1946, ("People's Republic of Bulgaria", 1948))],
                                               'splits': (1947,)}),
    ]),
    'guatemala': ('Guatemala', 'Guatemala', [
        ('Guatemala', 'guatemala', 'Guatemala', '#8a6ab0', {'en': 'Guatemala'}),
    ]),
    # Nutida stater, åttonde omgången (#644)
    'liberia': ('Liberia', 'Liberia', [
        ('Republic of Liberia', 'liberia', 'Liberia', '#3a8ab0', {'en': 'Liberia'}),
    ]),
    # Bara från 1976: Cliopatrias Portuguese Republic 1911–1925 omfattar också kolonierna
    'portugal': ('Portugal', 'Portugal', [
        ('Portugal', 'portugal', 'Portugal', '#4aa070', {'en': 'Portugal'}),
    ]),
    'malawi': ('Malawi', 'Malawi', [
        ('Malawi', 'malawi', 'Malawi', '#c05a5a', {'en': 'Malawi'}),
    ]),
    # Cliopatrias tre poster (republiken 1919–1943, Hungary och folkrepubliken) överlappar inte; Cliopatria anger
    # Q28513 (Österrike-Ungern) för Hungary, rätt id är Q28
    'ungern': ('Ungern', 'Hungary', [
        # Cliopatria räknar landet till Sovjetunionen 1945–1946 och ritar det som "Hungarian Nationalists" 1956–1957 (#1469): de åren
        # ritas landet med sin gräns 1947 och 1955, som är densamma som 1950 och 1958 (docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md)
        (['Hungarian Republic', 'Hungary', "Hungarian People's Republic"], 'ungern', 'Ungern', '#c0703a',
         {'en': 'Hungary', 'wikidata': 'Q28',
          'fill': [(1945, 1946, ('Hungary', 1947)), (1956, 1957, ("Hungarian People's Republic", 1955))]}),
    ]),
    # Cliopatria anger Q187830 (Österrikes historia) för andra republiken; rätt id är Q40
    'osterrike': ('Österrike', 'Austria', [
        # Cliopatria ritar landet som de fyra ockupationszonerna 1945 och utan den sovjetiska zonen 1946 (#1469): de åren ritas landet med
        # sin gräns 1947, samma post till 1991 (docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md)
        (['Republic of Austria', 'Second Republic of Austria'], 'osterrike', 'Österrike', '#c04050',
         {'en': 'Austria', 'wikidata': 'Q40', 'fill': [(1945, 1946, ('Second Republic of Austria', 1947))]}),
    ]),
    'panama': ('Panama', 'Panama', [
        ('Republic of Panama', 'panama', 'Panama', '#5a9ac0', {'en': 'Panama'}),
    ]),
    'tjeckien': ('Tjeckien', 'Czech Republic', [
        ('Czech Republic', 'tjeckien', 'Tjeckien', '#5a6ab0', {'en': 'Czech Republic'}),
    ]),
    'forenade-arabemiraten': ('Förenade arabemiraten', 'United Arab Emirates', [
        ('United Arab Emirates', 'forenade-arabemiraten', 'Förenade arabemiraten', '#3a9a7a', {'en': 'United Arab Emirates'}),
    ]),
    # Cliopatria kallar 1992–2005 "Serbia-Montenegro", men staten hette Förbundsrepubliken Jugoslavien till 4 februari
    # 2003 enligt Wikidata och Wikipedia; posten delas därför 2003 (#1332). Cliopatria räknar de serbiska områdena i
    # Kroatien och Bosnien och Hercegovina till staten 1992–1995; de åren ritas den med sin egen gräns 1996 (beslut
    # 2026-11-13, ockupation och inbördeskrig). Kosovo ingår inte i Serbien i Cliopatria efter 1999, som Rikard beslutade
    # (docs/omstridda-granser.md)
    'serbien': ('Serbien', 'Serbia', [
        ('Serbia-Montenegro', 'forbundsrepubliken-jugoslavien', 'Förbundsrepubliken Jugoslavien', '#8a5ab0',
         {'en': 'Federal Republic of Yugoslavia', 'wikidata': 'Q838261', 'years': (1992, 2002),
          'fill': [(1992, 1995, ('Serbia-Montenegro', 1996))]}),
        ('Serbia-Montenegro', 'serbien-och-montenegro', 'Serbien och Montenegro', '#8a5ab0',
         {'en': 'Serbia and Montenegro', 'wikidata': 'Q37024', 'years': (2003, 2005)}),
        ('Republic of Serbia', 'serbien', 'Serbien', '#8a5ab0', {'en': 'Serbia'}),
    ]),
    # Irländska fristaten 1922–1937 och Éire slås ihop till Irland (Q27)
    'irland': ('Irland', 'Ireland', [
        (['Irish Free State', 'Éire'], 'irland', 'Irland', '#5aa060', {'en': 'Ireland', 'wikidata': 'Q27'}),
    ]),
    # Nutida stater, nionde omgången (#644). Azerbajdzjan väntar på lösningen för Nagorno-Karabach (tas med Armenien)
    'sierra-leone': ('Sierra Leone', 'Sierra Leone', [
        ('Sierra Leone', 'sierra-leone', 'Sierra Leone', '#c06a3a', {'en': 'Sierra Leone'}),
    ]),
    'sri-lanka': ('Sri Lanka', 'Sri Lanka', [
        ('Sri Lanka', 'sri-lanka', 'Sri Lanka', '#c05a5a', {'en': 'Sri Lanka'}),
    ]),
    'lettland': ('Lettland', 'Latvia', [
        ('Republic of Latvia', 'lettland', 'Lettland', '#a04a5a', {'en': 'Latvia'}),
    ]),
    # Cliopatria kallar Litauen 1919–1939 "Kingdom of Lithuania" med id:t för det medeltida kungariket (Q1656775);
    # posterna slås ihop till Litauen (Q37)
    'litauen': ('Litauen', 'Lithuania', [
        (['Kingdom of Lithuania', 'Republic of Lithuania'], 'litauen', 'Litauen', '#4aa0a0', {'en': 'Lithuania', 'wikidata': 'Q37'}),
    ]),
    'togo': ('Togo', 'Togo', [
        ('Togo', 'togo', 'Togo', '#5aa070', {'en': 'Togo'}),
    ]),
    'costa-rica': ('Costa Rica', 'Costa Rica', [
        ('Republic of Costa Rica', 'costa-rica', 'Costa Rica', '#c07a4a', {'en': 'Costa Rica'}),
    ]),
    'dominikanska-republiken': ('Dominikanska republiken', 'Dominican Republic', [
        ('Dominican Republic', 'dominikanska-republiken', 'Dominikanska republiken', '#3a8a7a', {'en': 'Dominican Republic'}),
    ]),
    # Bara från 1992; Cliopatrias Independent State of Croatia 1941–1944 är inte med. Under kriget 1992–1995 ritar Cliopatria
    # delar av Kroatien och Bosnien och Hercegovina som Förbundsrepubliken Jugoslavien (och delar av Bosnien som Kroatien);
    # de åren ritas länderna med sin egen gräns 1996 (#1332, beslut 2026-11-13, ockupation och inbördeskrig)
    'kroatien': ('Kroatien', 'Croatia', [
        ('Republic of Croatia', 'kroatien', 'Kroatien', '#c04a6a', {'en': 'Croatia', 'fill': [(1992, 1995, ('Republic of Croatia', 1996))]}),
    ]),
    'bosnien-och-hercegovina': ('Bosnien och Hercegovina', 'Bosnia and Herzegovina', [
        ('Bosnia and Herzegovina', 'bosnien-och-hercegovina', 'Bosnien och Hercegovina', '#4a7ac0',
         {'en': 'Bosnia and Herzegovina', 'fill': [(1992, 1995, ('Bosnia and Herzegovina', 1996))]}),
    ]),
    'estland': ('Estland', 'Estonia', [
        (['Estonia', 'Republic of Estonia'], 'estland', 'Estland', '#3a8ab0', {'en': 'Estonia', 'wikidata': 'Q191'}),
    ]),
    # Nutida stater, tionde omgången (#644)
    'azerbajdzjan': ('Azerbajdzjan', 'Azerbaijan', [
        ('Republic of Azerbaijan', 'azerbajdzjan', 'Azerbajdzjan', '#3a9ab0', {'en': 'Azerbaijan'}),
    ]),
    'armenien': ('Armenien', 'Armenia', [
        ('Republic of Armenia', 'armenien', 'Armenien', '#c06a4a', {'en': 'Armenia'}),
    ]),
    # Bara från 1918: Cliopatrias "Georgia" har också med ett medeltida rike (947–1009). Cliopatria anger Q4962
    # (en förgreningssida); rätt id är Q230
    'georgien': ('Georgien', 'Georgia', [
        ('Georgia', 'georgien', 'Georgien', '#a04a7a', {'en': 'Georgia', 'wikidata': 'Q230', 'years': (1918, 2024)}),
    ]),
    # Cliopatria anger Q33946 (Tjeckoslovakien) för Slovakien; rätt id är Q214
    'slovakien': ('Slovakien', 'Slovakia', [
        ('Slovakia', 'slovakien', 'Slovakien', '#4aa070', {'en': 'Slovakia', 'wikidata': 'Q214'}),
    ]),
    'bhutan': ('Bhutan', 'Bhutan', [
        ('Kingdom of Bhutan', 'bhutan', 'Bhutan', '#c0703a', {'en': 'Bhutan'}),
    ]),
    # Från 1648: före dess räknar Cliopatria Edsförbundet också till Tysk-romerska riket
    'schweiz': ('Schweiz', 'Switzerland', [
        ('Swiss Confederation', 'schweiz', 'Schweiz', '#c04040', {'en': 'Switzerland', 'years': (1648, 2024)}),
    ]),
    # Från 1950: före dess ingår Nederländerna i nederländska kolonialväldet
    'nederlanderna': ('Nederländerna', 'Netherlands', [
        ('Netherlands', 'nederlanderna', 'Nederländerna', '#d0803a', {'en': 'Netherlands', 'years': (1950, 2024)}),
    ]),
    'salomonoarna': ('Salomonöarna', 'Solomon Islands', [
        ('Solomon Islands', 'salomonoarna', 'Salomonöarna', '#4a8ac0', {'en': 'Solomon Islands'}),
    ]),
    'guinea-bissau': ('Guinea-Bissau', 'Guinea-Bissau', [
        ('Republic of Guinea-Bissau', 'guinea-bissau', 'Guinea-Bissau', '#c0a04a', {'en': 'Guinea-Bissau'}),
    ]),
    'lesotho': ('Lesotho', 'Lesotho', [
        ('Lesotho', 'lesotho', 'Lesotho', '#6a5ab0', {'en': 'Lesotho'}),
    ]),
    # Nutida stater, elfte omgången (#644)
    # Storbritannien från 2000, när Brittiska imperiet slutar (gruppen brittiska-imperiet, där Kingdom of Great Britain är
    # moderlandet). Cliopatria anger Q23666 (ön Storbritannien); här Q145, Förenade kungariket
    'storbritannien': ('Storbritannien', 'United Kingdom', [
        ('Kingdom of Great Britain', 'storbritannien', 'Storbritannien', '#c2557a',
         {'en': 'United Kingdom', 'wikidata': 'Q145', 'years': (2000, 2024),
          # Cliopatria räknar Oman, Qatar och Förenade arabemiraten till Storbritannien 2000–2023, samtidigt som de är
          # egna länder i Cliopatria (år 2024 har posten bara de brittiska öarna)
          'minus': ['Sultanate of Oman', 'State of Qatar', 'United Arab Emirates', 'Kingdom of Bahrain']}),
    ]),
    'belgien': ('Belgien', 'Belgium', [
        ('Kingdom of Belgium', 'belgien', 'Belgien', '#a04a7a', {'en': 'Belgium'}),
    ]),
    'ekvatorialguinea': ('Ekvatorialguinea', 'Equatorial Guinea', [
        ('Equatorial Guinea', 'ekvatorialguinea', 'Ekvatorialguinea', '#c05a5a', {'en': 'Equatorial Guinea'}),
    ]),
    # Cliopatria anger Q467864 (Socialistiska folkrepubliken Albanien) också efter 1991; rätt id är Q222.
    # Albanien 1912–1945 och folkrepubliken 1946–1990 (#1332), som i Cliopatria
    'albanien': ('Albanien', 'Albania', [
        ('Albania', 'albanien-1912', 'Albanien', '#c04a4a', {'en': 'Albania'}),
        ("People's Socialist Republic of Albania", 'socialistiska-folkrepubliken-albanien', 'Socialistiska folkrepubliken Albanien',
         '#c04a4a', {'en': "People's Socialist Republic of Albania"}),
        ('Republic of Albania', 'albanien', 'Albanien', '#c04a4a', {'en': 'Albania', 'wikidata': 'Q222'}),
    ]),
    'moldavien': ('Moldavien', 'Moldova', [
        ('Republic of Moldova', 'moldavien', 'Moldavien', '#5a7ab0', {'en': 'Moldova'}),
    ]),
    'nordmakedonien': ('Nordmakedonien', 'North Macedonia', [
        ('Former Yugoslav Republic of Macedonia', 'nordmakedonien', 'Nordmakedonien', '#d0803a', {'en': 'North Macedonia'}),
    ]),
    'burundi': ('Burundi', 'Burundi', [
        ('Republic of Burundi', 'burundi', 'Burundi', '#4aa070', {'en': 'Burundi'}),
    ]),
    'belize': ('Belize', 'Belize', [
        ('Belize', 'belize', 'Belize', '#4a8ab0', {'en': 'Belize'}),
    ]),
    'djibouti': ('Djibouti', 'Djibouti', [
        ('Republic of Djibouti', 'djibouti', 'Djibouti', '#5aa0a0', {'en': 'Djibouti'}),
    ]),
    'el-salvador': ('El Salvador', 'El Salvador', [
        ('Republic of El Salvador', 'el-salvador', 'El Salvador', '#5a6ab0', {'en': 'El Salvador'}),
    ]),
    # Nutida stater, tolfte omgången (#644). Östtimor väntar: Cliopatria räknar landet till Indonesien till och med 2005
    'fiji': ('Fiji', 'Fiji', [
        ('Republic of Fiji', 'fiji', 'Fiji', '#4a9ab0', {'en': 'Fiji'}),
    ]),
    'slovenien': ('Slovenien', 'Slovenia', [
        ('Republic of Slovenia', 'slovenien', 'Slovenien', '#4a7ab0', {'en': 'Slovenia'}),
    ]),
    'bahamas': ('Bahamas', 'The Bahamas', [
        ('Commonwealth of The Bahamas', 'bahamas', 'Bahamas', '#3aa0b0', {'en': 'The Bahamas'}),
    ]),
    # Wikidatas svenska etikett är Swaziland; Eswatini är dess svenska alias och Cliopatrias namn
    'eswatini': ('Eswatini', 'Eswatini', [
        ('Eswatini', 'eswatini', 'Eswatini', '#5a8a4a', {'en': 'Eswatini'}),
    ]),
    'vanuatu': ('Vanuatu', 'Vanuatu', [
        ('Vanuatu', 'vanuatu', 'Vanuatu', '#a07a3a', {'en': 'Vanuatu'}),
    ]),
    'jamaica': ('Jamaica', 'Jamaica', [
        ('Jamaica', 'jamaica', 'Jamaica', '#4aa060', {'en': 'Jamaica'}),
    ]),
    'qatar': ('Qatar', 'Qatar', [
        ('State of Qatar', 'qatar', 'Qatar', '#8a3a5a', {'en': 'Qatar'}),
    ]),
    'gambia': ('Gambia', 'The Gambia', [
        ('Republic of The Gambia', 'gambia', 'Gambia', '#c07a4a', {'en': 'The Gambia'}),
    ]),
    # Cliopatria anger Q139708 (Franska mandatet för Syrien och Libanon) också efter 1944; rätt id är Q822
    'libanon': ('Libanon', 'Lebanon', [
        ('Lebanon', 'libanon', 'Libanon', '#3a8a5a', {'en': 'Lebanon', 'wikidata': 'Q822'}),
    ]),
    'kap-verde': ('Kap Verde', 'Cape Verde', [
        ('Republic of Cabo Verde', 'kap-verde', 'Kap Verde', '#3a6aa0', {'en': 'Cape Verde'}),
    ]),
    # Nutida stater, trettonde omgången (#644)
    # Kosovo som stat från självständighetsförklaringen 2008 (Rikards beslut, fall 8 i docs/omstridda-granser.md);
    # Cliopatria har Kosovo redan från 2000, och 2000–2007 visas området utan stat
    'kosovo': ('Kosovo', 'Kosovo', [
        ('Kosovo', 'kosovo', 'Kosovo', '#4a6ab0', {'en': 'Kosovo', 'years': (2008, 2024)}),
    ]),
    # Hela ön ritas som Cypern (Rikards beslut, fall 5): Norra Cypern läggs till ur DISPUTED
    'cypern': ('Cypern', 'Cyprus', [
        ('Republic of Cyprus', 'cypern', 'Cypern', '#c08a3a', {'en': 'Cyprus'}),
    ]),
    # Bara från 2006: Cliopatrias Montenegro har också furstendömet och kungariket 1853–1915
    'montenegro': ('Montenegro', 'Montenegro', [
        ('Montenegro', 'montenegro', 'Montenegro', '#b04a4a', {'en': 'Montenegro', 'years': (2006, 2024)}),
    ]),
    # Bara från 1987, Cliopatrias nutida post (Cliopatria har sultanatet 1363–1889 och inget 1890–1986). Cliopatria anger
    # Q887803 (det historiska sultanatet); rätt id för landet är Q921
    'brunei': ('Brunei', 'Brunei', [
        ('Sultanate of Brunei', 'brunei', 'Brunei', '#c0a03a', {'en': 'Brunei', 'wikidata': 'Q921', 'years': (1987, 2024)}),
    ]),
    'trinidad-och-tobago': ('Trinidad och Tobago', 'Trinidad and Tobago', [
        ('Republic of Trinidad and Tobago', 'trinidad-och-tobago', 'Trinidad och Tobago', '#b04a5a', {'en': 'Trinidad and Tobago'}),
    ]),
    'mauritius': ('Mauritius', 'Mauritius', [
        ('Mauritius', 'mauritius', 'Mauritius', '#5a6ab0', {'en': 'Mauritius'}),
    ]),
    # Cliopatria anger Q2719360 (det medeltida hertigdömet); rätt id är Q32
    'luxemburg': ('Luxemburg', 'Luxembourg', [
        ('Luxembourg', 'luxemburg', 'Luxemburg', '#5a9ac0', {'en': 'Luxembourg', 'wikidata': 'Q32'}),
    ]),
    'sao-tome-och-principe': ('São Tomé och Príncipe', 'São Tomé and Príncipe', [
        ('São Tomé and Príncipe', 'sao-tome-och-principe', 'São Tomé och Príncipe', '#4aa070', {'en': 'São Tomé and Príncipe'}),
    ]),
    'bahrain': ('Bahrain', 'Bahrain', [
        ('Kingdom of Bahrain', 'bahrain', 'Bahrain', '#b04a6a', {'en': 'Bahrain'}),
    ]),
    'singapore': ('Singapore', 'Singapore', [
        ('Republic of Singapore', 'singapore', 'Singapore', '#c05a5a', {'en': 'Singapore'}),
    ]),
    # Nutida stater, fjortonde omgången (#644). Saint Kitts och Nevis väntar: Cliopatrias "Saint Kitts" ligger på ön
    # Saint Croix i Amerikanska Jungfruöarna, och Mikronesiska federationen har bara ön Pohnpei i Cliopatria. Andorra väntar:
    # Spaniens och Frankrikes förenklade gränser täcker nästan hela landet
    'malta': ('Malta', 'Malta', [
        ('Malta', 'malta', 'Malta', '#c04a4a', {'en': 'Malta'}),
    ]),
    'barbados': ('Barbados', 'Barbados', [
        ('Barbados', 'barbados', 'Barbados', '#3a6ab0', {'en': 'Barbados'}),
    ]),
    'dominica': ('Dominica', 'Dominica', [
        ('Commonwealth of Dominica', 'dominica', 'Dominica', '#4a9a5a', {'en': 'Dominica'}),
    ]),
    'saint-lucia': ('Saint Lucia', 'Saint Lucia', [
        ('Saint Lucia', 'saint-lucia', 'Saint Lucia', '#4a8ab0', {'en': 'Saint Lucia'}),
    ]),
    'antigua-och-barbuda': ('Antigua och Barbuda', 'Antigua and Barbuda', [
        ('Antigua and Barbuda', 'antigua-och-barbuda', 'Antigua och Barbuda', '#c05a4a', {'en': 'Antigua and Barbuda'}),
    ]),
    'saint-vincent-och-grenadinerna': ('Saint Vincent och Grenadinerna', 'Saint Vincent and the Grenadines', [
        ('Saint Vincent', 'saint-vincent-och-grenadinerna', 'Saint Vincent och Grenadinerna', '#5aa07a',
         {'en': 'Saint Vincent and the Grenadines'}),
    ]),
    'grenada': ('Grenada', 'Grenada', [
        ('Grenada', 'grenada', 'Grenada', '#c08a3a', {'en': 'Grenada'}),
    ]),
    'seychellerna': ('Seychellerna', 'Seychelles', [
        ('Seychelles', 'seychellerna', 'Seychellerna', '#3a8a9a', {'en': 'Seychelles'}),
    ]),
    'palau': ('Palau', 'Palau', [
        ('Palau', 'palau', 'Palau', '#5a7ac0', {'en': 'Palau'}),
    ]),
    # Nutida stater, femtonde omgången (#644). Etiopien efter kejsardömet: Cliopatrias Ethiopia från 1975
    # (Etiopiska kejsardömet tar posten till och med 1974)
    'etiopien': ('Etiopien', 'Ethiopia', [
        ('Ethiopia', 'etiopien', 'Etiopien', '#5a9a4a', {'en': 'Ethiopia', 'years': (1975, 2024)}),
    ]),
    # Östtimor (Rikards beslut om nutida omstridda gränser, #556): självständigt från 2002 (UD, FN:s UNTAET).
    # Cliopatria har landet från 2006 och räknar det till Indonesien 1976–2005; åren 2002–2005 får gränsen ur
    # DISPUTED ('osttimor'), och 1976–2001 räknas området inte till Indonesien
    'osttimor': ('Östtimor', 'Timor-Leste', [
        ('East Timor', 'osttimor', 'Östtimor', '#c0804a', {'en': 'Timor-Leste', 'prepend': (2002, 2005)}),
    ]),
    # Medeltidens luckor, första omgången (#645): de tio största luckorna 1000–1200 enligt tools/tackning_riken.py, med
    # undantag av Tibetans (Cliopatrias post pekar på folkgruppen Tibetaner, Q187985, inte på en stat; kvar till nästa omgång).
    # Svenska namn är Wikidatas svenska etiketter; Kimek-Kipchak saknar svenskt namn och får Cliopatrias engelska.
    # Cliopatria anger fel Wikidata-id för Kingdom of France (Q207162, Bourbonska restaurationen; rätt är Q70972) och Old Kingdom of
    # Norway (Q202266, Margareta I; rätt är Q2196956, Norgesväldet), kontrollerat mot Wikidata 2026-11-07.
    'kimek-kipchak': ('Kimek-Kipchak confederation', 'Kimek-Kipchak confederation', [
        ('Kimek-Kipchak confederation', 'kimek-kipchak', 'Kimek-Kipchak confederation', '#b89a4a', {'en': 'Kimek-Kipchak confederation'}),
    ]),
    'ghaznaviderna': ('Ghaznaviderna', 'Ghaznavid Empire', [
        # Cliopatria anger dynastin Ghaznaviderna (Q12844800); riket är Q249578 (Ghaznavid Empire, 962–1187, historiskt land),
        # kontrollerat mot Wikidata 2026-11-20 (#2005)
        ('Ghaznavid Empire', 'ghaznaviderna', 'Ghaznaviderna', '#4a9a6a', {'en': 'Ghaznavid Empire', 'wikidata': 'Q249578'}),
    ]),
    'seldjukiska-riket': ('Seldjukiska riket', 'Great Seljuk Empire', [
        ('Great Seljuk Empire', 'seldjukiska-riket', 'Seldjukiska riket', '#c07a4a', {'en': 'Great Seljuk Empire'}),
    ]),
    'liaodynastin': ('Liaodynastin', 'Liao dynasty', [
        ('Liao Dynasty', 'liaodynastin', 'Liaodynastin', '#6a8ac0', {'en': 'Liao dynasty'}),
    ]),
    'shrivijaya': ('Shrivijaya', 'Srivijaya', [
        ('Srivijaya', 'shrivijaya', 'Shrivijaya', '#4aa0a0', {'en': 'Srivijaya'}),
    ]),
    'republiken-novgorod': ('Republiken Novgorod', 'Novgorod Republic', [
        ('Novgorod Republic', 'republiken-novgorod', 'Republiken Novgorod', '#9a6ab0', {'en': 'Novgorod Republic'}),
    ]),
    'kungariket-ungern': ('Kungariket Ungern', 'Kingdom of Hungary', [
        ('Kingdom of Hungary', 'kungariket-ungern', 'Kungariket Ungern', '#c05a4a', {'en': 'Kingdom of Hungary'}),
    ]),
    'kungariket-frankrike': ('Kungariket Frankrike', 'Kingdom of France', [
        ('Kingdom of France', 'kungariket-frankrike', 'Kungariket Frankrike', '#4a6ac0', {'en': 'Kingdom of France', 'wikidata': 'Q70972'}),
    ]),
    'kungariket-england': ('Kungariket England', 'Kingdom of England', [
        ('Kingdom of England', 'kungariket-england', 'Kungariket England', '#c04a6a', {'en': 'Kingdom of England'}),
        # Luckorna 1072–1168 och 1645–1661 (#1741, DasKrokodils ja 2026-11-15). Cliopatrias Norman England räknas till Kungariket
        # England (MemberOf); Cliopatrias Q200485 är händelsen "Normandernas erövring av England" och används inte.
        ('Norman England', 'england-1072', 'Kungariket England', '#c04a6a', {'en': 'Kingdom of England', 'wikidata': None}),
        ('Commonwealth of England', 'engelska-samvaldet', 'Engelska samväldet', '#c04a6a', {'en': 'Commonwealth of England', 'wikidata': 'Q330362'}),
    ]),
    # Öarna (Kingdom of the Isles 1085–1176, Kingdom of Mann 1177–1271) ritar Cliopatria både som eget kungarike och i Norge; de
    # klipps bort ur Norgesväldet och visas som Kungariket Man (#1742).
    # Norge ingår i Nordsjöväldet 1028–1039 i Cliopatria, som också har Old Kingdom of Norway de åren; Norge klipps bort ur
    # Norgesväldet då, så att det inte ritas två gånger (#1602).
    'norgesvaldet': ('Norgesväldet', 'Old Kingdom of Norway', [
        ('Old Kingdom of Norway', 'norgesvaldet', 'Norgesväldet', '#4a8a9a', {'en': 'Old Kingdom of Norway', 'wikidata': 'Q2196956',
                                                                          'minus': [('North Sea Empire', 1028, 1039), ('Kingdom of the Isles', 1085, 1176),
                                                                                    ('Kingdom of Mann', 1177, 1271),
                                                                                    # Cliopatrias Norge 1066–1187 har en bit av Yorkshire som
                                                                                    # också är England; den klipps bort (#1742)
                                                                                    ('Norman England', 1072, 1168), ('Angevin Empire', 1169, 1187)],
                                                                          'minusKeepWestOf': (4.0, ('North Sea Empire',))}),
    ]),
    # Nordsjöväldet (#1602, DasKrokodils beslut 2026-11-15, alternativ A): Cliopatrias tre poster med deras egna gränser och år.
    # Regentlängderna säger något annat (Danmark–England 1040–1042, Norge–Danmark 1042–1047); det står öppet i faktarutan.
    # Cliopatrias Wikidata-id för Denmark-England (Q111953993) och Norway-Denmark (Q62651) gäller andra saker och används inte.
    'nordsjovaldet': ('Nordsjöväldet', 'North Sea Empire', [
        ('North Sea Empire', 'nordsjovaldet', 'Nordsjöväldet', '#b0604a', {'en': 'North Sea Empire', 'wikidata': 'Q3281269'}),
        ('Denmark-England', 'danmark-england', 'Danmark–England', '#b0604a', {'en': 'Denmark–England', 'wikidata': None}),
        ('Norway-Denmark', 'norge-danmark', 'Norge–Danmark', '#b0604a', {'en': 'Norway–Denmark', 'wikidata': None}),
    ]),
    # Medeltidens luckor, andra omgången (#645): Nordafrikas och Främre Orientens kalifat och dynastier, Polen, Bulgarien, Nubien
    # och Kara-Khitan. Svenska namn är Wikidatas svenska etiketter. Danmark (Cliopatrias Danish Realm) väntar: Cliopatrias Wikidata-id
    # Q756617 är dagens Danmark. Kingdom of Poland har Q577867, som Wikidata daterar 1025–1385 medan Cliopatrias post sträcker sig 962–1449.
    # Skottland, Strathclyde och Jämtland (#1721, DasKrokodils ja 2026-11-15): Cliopatrias poster med deras egna år. Cliopatrias
    # Wikidata-id för Strathclyde (Q124661, en förvaltningsregion 1975–1996) och Jaemtland (Q211661, landskapet) gäller annat;
    # Strathclyde får kungarikets id Q225890 (historikern).
    'kungariket-skottland': ('Kungariket Skottland', 'Kingdom of Scotland', [
        ('Kingdom of Alba', 'alba', 'Alba', '#4a6aa0', {'en': 'Kingdom of Alba', 'wikidata': 'Q1991742'}),
        # splits 1552 och 1556: Cliopatrias del av dagens Nordirland ska inte slås ihop bort vid den finare förenklingen
        ('Kingdom of Scotland', 'kungariket-skottland', 'Kungariket Skottland', '#4a6aa0', {'en': 'Kingdom of Scotland', 'wikidata': 'Q230791',
                                                                                         'splits': (1344, 1402, 1552, 1556),
                                                                                         # Isle of Man 1344–1401 är egen post i Cliopatria (#1742)
                                                                                         'minus': [('Isle of Man', 1344, 1401)]}),
    ]),
    # Kungariket Man (#1742, DasKrokodils ja 2026-11-15): Cliopatrias Kingdom of the Isles 1085–1176 och Kingdom of Mann 1177–1271
    # som en del (båda Q459188), och Isle of Man 1344–1401 som egen del; Cliopatrias Q9676 är dagens kronbesittning och används inte.
    'kungariket-man': ('Kungariket Man', 'Kingdom of the Isles', [
        (['Kingdom of the Isles', 'Kingdom of Mann'], 'kungariket-man', 'Kungariket Man', '#5a8a8a', {'en': 'Kingdom of the Isles', 'wikidata': 'Q459188'}),
        ('Isle of Man', 'isle-of-man', 'Isle of Man', '#5a8a8a', {'en': 'Isle of Man', 'wikidata': None}),
    ]),
    # Tidigmedeltidens Brittiska öar (#1744, DasKrokodils ja 2026-11-15): Cliopatrias poster med deras egna år och Wikidata.
    'wessex': ('Wessex', 'Kingdom of Wessex', [
        ('Kingdom of Wessex', 'wessex', 'Wessex', '#b0566a', {'en': 'Kingdom of Wessex', 'wikidata': 'Q105313'}),
    ]),
    'mercia': ('Mercia', 'Kingdom of Mercia', [
        # years: Cliopatrias Mercia 884–925 är en rest på 44 km² och visas inte (#1744)
        ('Kingdom of Mercia', 'mercia', 'Mercia', '#9a7a3a', {'en': 'Kingdom of Mercia', 'wikidata': 'Q105092', 'years': (534, 883)}),
    ]),
    'northumbria': ('Northumbria', 'Kingdom of Northumbria', [
        ('Kingdom of Northumbria', 'northumbria', 'Northumbria', '#6a7ab0', {'en': 'Kingdom of Northumbria', 'wikidata': 'Q107299'}),
    ]),
    'dal-riata': ('Dalriada', 'Dál Riata', [
        ('Dál Riata', 'dal-riata', 'Dalriada', '#5a9a8a', {'en': 'Dál Riata', 'wikidata': 'Q111471'}),
    ]),
    'strathclyde': ('Strathclyde', 'Kingdom of Strathclyde', [
        ('Strathclyde', 'strathclyde', 'Strathclyde', '#6a9a5a', {'en': 'Kingdom of Strathclyde', 'wikidata': 'Q225890'}),
    ]),
    'jamtland': ('Jämtland', 'Jämtland', [
        ('Jaemtland', 'jamtland', 'Jämtland', '#8a6ab0', {'en': 'Jämtland', 'wikidata': None}),
    ]),
    'fatimiderna': ('Fatimider', 'Fatimid Caliphate', [
        ('Fatimid Caliphate', 'fatimiderna', 'Fatimider', '#8aa04a', {'en': 'Fatimid Caliphate'}),
    ]),
    'almoravider': ('Almoravider', 'Almoravid dynasty', [
        ('Almoravid Dynasty', 'almoravider', 'Almoravider', '#b07a3a', {'en': 'Almoravid dynasty'}),
    ]),
    'ayyubiderna': ('Ayyubiderna', 'Ayyubid dynasty', [
        ('Ayyubid Sultanate', 'ayyubiderna', 'Ayyubiderna', '#5a9ab0', {'en': 'Ayyubid dynasty'}),
    ]),
    'almohader': ('Almohader', 'Almohad Caliphate', [
        # Almohader visas till 1259 (#2550, DasKrokodils val av alternativ 2): Cliopatrias post "Almohad Caliphate" 1260–1343 har
        # exakt Mariniderna-polygonens form (symmetrisk differens 0,000 grader² mot Marinid Sultanate 1250–1259) och visas hos
        # Mariniderna (plus nedan); Wikidata anger almohaderna 1121–1269. Almohadernas egen lilla post 1250–1259 (cirka 1 200 km²
        # vid Spaniens östkust) står kvar.
        ('Almohad Caliphate', 'almohader', 'Almohader', '#a05a8a', {'en': 'Almohad Caliphate', 'years': (1139, 1259)}),
    ]),
    'kalifatet-cordoba': ('Kalifatet Córdoba', 'Caliphate of Córdoba', [
        ('Caliphate of Córdoba', 'kalifatet-cordoba', 'Kalifatet Córdoba', '#7a9a3a', {'en': 'Caliphate of Córdoba'}),
    ]),
    'forsta-bulgariska-riket': ('Första bulgariska riket', 'First Bulgarian Empire', [
        ('First Bulgarian Empire', 'forsta-bulgariska-riket', 'Första bulgariska riket', '#3a9a5a', {'en': 'First Bulgarian Empire'}),
    ]),
    'kungariket-polen': ('Kungariket Polen', 'Kingdom of Poland', [
        ('Kingdom of Poland', 'kungariket-polen', 'Kungariket Polen', '#c07a8a', {'en': 'Kingdom of Poland'}),
    ]),
    # Cliopatrias `Makuria Kingdom` (1415–1518) har samma Wikidata-id som `Makuria` (Q829356, kungariket, år 500 (400-talet enligt Wikipedia)–1518)
    # och läggs till i samma del (#645, rikesomgång 3, 2026-11-30)
    'makuria': ('Makuria', 'Makuria', [
        (['Makuria', 'Makuria Kingdom'], 'makuria', 'Makuria', '#b08a5a', {'en': 'Makuria'}),
    ]),
    'kara-khitan': ('Kara-Khitan', 'Qara Khitai', [
        ('Kara-Khitans', 'kara-khitan', 'Kara-Khitan', '#5a7ab0', {'en': 'Qara Khitai'}),
    ]),
    'mamluksultanatet': ('Mamluksultanatet', 'Mamluk Sultanate', [
        ('Mamluk Sultanate', 'mamluksultanatet', 'Mamluksultanatet', '#a0804a', {'en': 'Mamluk Sultanate'}),
    ]),
    # Medeltidens luckor, tredje omgången (#645, Rikards beslut 2026-11-07): Danmark som eget rike med Wikidatas svenska namn
    # (Q756617, riket sedan 965; nutidens Danmark är gruppen danmark), Tibetanska imperiet, Moskvariket, Litauen, Kastilien och
    # Uiguriska khaganatet, som saknar svenskt namn på Wikidata och har det engelska. Väntar: Tibetans och Avar Khaganate (Cliopatrias
    # Wikidata-id är folkgrupper, inte riken) och Yenisei Kyrgyz (namn saknas på tre språk).
    # Danmark 1526–1939 (#1084, DasKrokodils ja 2026-11-13): Cliopatrias Denmark-Norway heter så ända till 1939, men Norge
    # gick 1814 till Sverige-Norge. Posten delas därför i Danmark-Norge (1526–1814, Q62651; Wikidata säger 1536–1814) och
    # Danmark (1815–1939). 1407–1525 täcks av Kalmarunionen, och 1940–1944 räknar Cliopatria området till Tyskland.
    # Cliopatrias Denmark-Norway har Island med till och med 1921, men Kingdom of Iceland finns från 1918 (Wikidata Q62567:
    # 1 december 1918). Danmark klipper därför bort Cliopatrias egen yta för Kingdom of Iceland 1918–1921 (#1381); från 1922
    # har Cliopatrias Danmark inte Island med, och de perioderna lämnas orörda.
    'konungariket-danmark': ('Konungariket Danmark', 'Kingdom of Denmark', [
        ('Kingdom of Denmark', 'konungariket-danmark', 'Konungariket Danmark', '#c05a6a', {'en': 'Kingdom of Denmark'}),
        ('Denmark-Norway', 'danmark-norge', 'Danmark-Norge', '#c05a6a',
         {'en': 'Denmark–Norway', 'wikidata': 'Q62651', 'years': (1526, 1814)}),
        ('Denmark-Norway', 'danmark-1815', 'Danmark', '#c05a6a', {'en': 'Denmark', 'wikidata': 'Q35', 'years': (1815, 1939),
                                                                    'minus': [('Kingdom of Iceland', 1918, 1921)]}),
    ]),
    'tibetanska-imperiet': ('Tibetanska imperiet', 'Tibetan Empire', [
        ('Tibetan Empire', 'tibetanska-imperiet', 'Tibetanska imperiet', '#b0704a', {'en': 'Tibetan Empire'}),
    ]),
    'moskvariket': ('Moskvariket', 'Grand Principality of Moscow', [
        ('Grand Principality of Moscow', 'moskvariket', 'Moskvariket', '#8a5ab0', {'en': 'Grand Principality of Moscow'}),
    ]),
    'storfurstendomet-litauen': ('Storfurstendömet Litauen', 'Grand Duchy of Lithuania', [
        ('Grand Duchy of Lithuania', 'storfurstendomet-litauen', 'Storfurstendömet Litauen', '#5aa07a', {'en': 'Grand Duchy of Lithuania'}),
    ]),
    'kastilianska-kronan': ('Kastilianska kronan', 'Crown of Castile', [
        ('Crown of Castile', 'kastilianska-kronan', 'Kastilianska kronan', '#c0a04a', {'en': 'Crown of Castile'}),
    ]),
    'uiguriska-khaganatet': ('Uyghur Khaganate', 'Uyghur Khaganate', [
        ('Uyghur Khaganate', 'uiguriska-khaganatet', 'Uyghur Khaganate', '#4a8ac0', {'en': 'Uyghur Khaganate'}),
    ]),
    # Medeltidens luckor, fjärde omgången (#645, DasKrokodils beslut 2026-11-12): de största kvarvarande luckorna 500–1500 enligt
    # tools/tackning_riken.py. Svenska namn är Wikidatas svenska etiketter; saknas en svensk etikett används den engelska (beslutet).
    # Cliopatrias Tibetans pekar på folkgruppen (Q187985) och får Wikidatas Era of Fragmentation (Q2065143), Yenisei Kyrgyz pekar på
    # folkgruppen (Q83142) och får staten Kyrgyz Khaganate (Q2047076), och Western/Eastern Göktürks pekar båda på gökturkarna
    # (Q205466) och får Västturkiska (Q874357) respektive Östturkiska khaganatet (Q2607292), kontrollerat mot Wikidata 2026-11-12.
    # Väntar: Avar Khaganate (Cliopatrias id Q68962 är fortfarande folkgruppen Avarer).
    'era-of-fragmentation': ('Era of Fragmentation', 'Era of Fragmentation', [
        ('Tibetans', 'era-of-fragmentation', 'Era of Fragmentation', '#a8784a', {'en': 'Era of Fragmentation', 'wikidata': 'Q2065143'}),
    ]),
    'yenisei-kyrgyz': ('Yenisei Kyrgyz', 'Yenisei Kyrgyz', [
        ('Yenisei Kyrgyz', 'yenisei-kyrgyz', 'Yenisei Kyrgyz', '#6a9aa0', {'en': 'Yenisei Kyrgyz', 'wikidata': 'Q2047076'}),
    ]),
    'rouran': ('Rouran Khaganate', 'Rouran Khaganate', [
        ('Rouran Khaganate', 'rouran', 'Rouran Khaganate', '#9a8a4a', {'en': 'Rouran Khaganate'}),
    ]),
    'vastturkiska-khaganatet': ('Västturkiska khaganatet', 'Western Turkic Khaganate', [
        ('Western Göktürks', 'vastturkiska-khaganatet', 'Västturkiska khaganatet', '#4a9a8a',
         {'en': 'Western Turkic Khaganate', 'wikidata': 'Q874357'}),
    ]),
    'ostturkiska-khaganatet': ('Östturkiska khaganatet', 'Eastern Turkic Khaganate', [
        ('Eastern Göktürks', 'ostturkiska-khaganatet', 'Östturkiska khaganatet', '#3a7a9a',
         {'en': 'Eastern Turkic Khaganate', 'wikidata': 'Q2607292'}),
    ]),
    'turgesh': ('Türgesh', 'Türgesh', [
        ('Türgesh', 'turgesh', 'Türgesh', '#b08a6a', {'en': 'Türgesh'}),
    ]),
    'samaniderna': ('Samanider', 'Samanid dynasty', [
        ('Samanid Empire', 'samaniderna', 'Samanider', '#5aa05a', {'en': 'Samanid dynasty'}),
    ]),
    'visigotiska-riket': ('Visigotiska riket', 'Visigothic Kingdom', [
        ('Visigothic Kingdom', 'visigotiska-riket', 'Visigotiska riket', '#a06a4a', {'en': 'Visigothic Kingdom'}),
    ]),
    # Cliopatrias Mongol Khanate (1468–1635) läggs till Norra Yuandynastin (#1331). Cliopatrias Wikidata-id Q19927420 är en
    # förgreningssida; av rikena där är det bara Norra Yuan (Q8959, 1368–1635 enligt Wikipedia) som stämmer med år och plats.
    'norra-yuandynastin': ('Norra Yuandynastin', 'Northern Yuan dynasty', [
        ('Northern Yuan', 'norra-yuandynastin', 'Norra Yuandynastin', '#7a6ab0', {'en': 'Northern Yuan dynasty'}),
        ('Mongol Khanate', 'norra-yuandynastin-1468', 'Norra Yuandynastin', '#7a6ab0',
         {'en': 'Northern Yuan dynasty', 'wikidata': 'Q8959'}),
    ]),
    'kungariket-alodia': ('Kungariket Alodia', 'Alodia', [
        ('Alodia', 'kungariket-alodia', 'Kungariket Alodia', '#c09a5a', {'en': 'Alodia'}),
    ]),
    'cordobaemiratet': ('Córdobaemiratet', 'Emirate of Córdoba', [
        ('Emirate of Córdoba', 'cordobaemiratet', 'Córdobaemiratet', '#6a9a3a', {'en': 'Emirate of Córdoba'}),
    ]),
    # Medeltidens luckor, femte omgången (#645): de största kvarvarande luckorna 500–1500 enligt tools/tackning_riken.py
    # (2026-11-12). Svenska namn är Wikidatas svenska etiketter, annars engelska. Cliopatrias White Huns pekar på en
    # förgreningssida (Q41761342) och får Heftaliter (Q26576), och Khazaria pekar på folket khazarer (Q173282) och får staten
    # Khazar Khaganate (Q2090473), kontrollerat mot Wikidata 2026-11-12. Great Jin är Jurchens Jindynasti 1115–1234 (Q5066).
    'suidynastin': ('Suidynastin', 'Sui dynasty', [
        ('Sui Dynasty', 'suidynastin', 'Suidynastin', '#c0604a', {'en': 'Sui dynasty'}),
    ]),
    'heftaliter': ('Heftaliter', 'Hephthalites', [
        ('White Huns', 'heftaliter', 'Heftaliter', '#8a7a5a', {'en': 'Hephthalites', 'wikidata': 'Q26576'}),
    ]),
    'sodra-qidynastin': ('Södra Qidynastin', 'Southern Qi', [
        ('Southern Qi', 'sodra-qidynastin', 'Södra Qidynastin', '#5a8a6a', {'en': 'Southern Qi'}),
    ]),
    'khazar-khaganate': ('Khazar Khaganate', 'Khazar Khaganate', [
        ('Khazaria', 'khazar-khaganate', 'Khazar Khaganate', '#a07a9a', {'en': 'Khazar Khaganate', 'wikidata': 'Q2090473'}),
    ]),
    'ghuriderna': ('Ghuriderna', 'Ghurid dynasty', [
        ('Ghurid Dynasty', 'ghuriderna', 'Ghuriderna', '#7a9a4a', {'en': 'Ghurid dynasty'}),
    ]),
    'jindynastin-jurchen': ('Jindynastin', 'Jin dynasty', [
        ('Great Jin', 'jindynastin-jurchen', 'Jindynastin', '#b08a3a', {'en': 'Jin dynasty'}),
    ]),
    'qocho': ('Qocho', 'Qocho', [
        ('Qocho Kingdom', 'qocho', 'Qocho', '#4a9ab0', {'en': 'Qocho'}),
    ]),
    'tulunider': ('Tulunider', 'Tulunids', [
        ('Tulunids', 'tulunider', 'Tulunider', '#9a6a4a', {'en': 'Tulunids'}),
    ]),
    'rustamider': ('Rustamiderna', 'Rustamid dynasty', [
        ('Rustamid dynasty', 'rustamider', 'Rustamiderna', '#6a7ab0', {'en': 'Rustamid dynasty'}),
    ]),
    'hafsiderna': ('Hafsiderna', 'Hafsid dynasty', [
        ('Hafsid Dynasty', 'hafsiderna', 'Hafsiderna', '#4a8a7a', {'en': 'Hafsid dynasty'}),
    ]),
    'aghlabider': ('Aghlabider', 'Aghlabids', [
        ('Aghlabid Dynasty', 'aghlabider', 'Aghlabider', '#b0605a', {'en': 'Aghlabids'}),
    ]),
    # Medeltidens luckor, sjätte omgången (#645): de största kvarvarande luckorna 500–1500 enligt tools/tackning_riken.py
    # (2026-11-13), med Kazakkhanatet och Moldavien som börjar på 1300- och 1400-talen. Svenska namn är Wikidatas svenska
    # etiketter; Tuyuhun saknar svensk etikett och har den engelska. Väntar: Tibet (Cliopatrias Q521263 är "Tibets historia",
    # inte en stat), Mongol Khanate (Q19927420 är en förgreningssida), Avar Khaganate (folkgruppen Avarer) och Ostrogothic Kingdom
    # (Wikidata "Ostrogoternas rike", medan INFLUENCE_NAMES nedan redan säger "Östgoternas rike"; namnet bör väljas först).
    'sibirkhanatet': ('Sibirkhanatet', 'Siberian Khanate', [
        ('Khanate of Sibir', 'sibirkhanatet', 'Sibirkhanatet', '#6a8aa0', {'en': 'Siberian Khanate'}),
    ]),
    'rashtrakutariket': ('Rashtrakutariket', 'Rashtrakuta dynasty', [
        ('Rashtrakuta Dynasty', 'rashtrakutariket', 'Rashtrakutariket', '#b07a4a', {'en': 'Rashtrakuta dynasty'}),
    ]),
    'tuyuhun': ('Tuyuhun', 'Tuyuhun', [
        ('Tuyuhun', 'tuyuhun', 'Tuyuhun', '#8a9a5a', {'en': 'Tuyuhun'}),
    ]),
    'vakatakariket': ('Vakatakariket', 'Vakataka empire', [
        ('Vakataka Kingdom', 'vakatakariket', 'Vakatakariket', '#a0604a', {'en': 'Vakataka empire'}),
    ]),
    'norra-wei': ('Norra Wei', 'Northern Wei', [
        ('Northern Wei', 'norra-wei', 'Norra Wei', '#5a7a9a', {'en': 'Northern Wei'}),
    ]),
    'kanem-bornu': ('Kanem-Bornu', 'Kanem-Bornu Empire', [
        # Kanem 1072–1384 (Cliopatrias Empire of Kanem, två gränsperioder som slås ihop till en) och Bornu från 1385: samma stat enligt Wikipedia och
        # Wikidata (Q1139762). Kanems gräns i Cliopatria är bara kärnområdet vid Tchadsjön (#2550).
        (['Empire of Kanem', 'Bornu Empire'], 'kanem-bornu', 'Kanem-Bornu', '#b09a4a', {'en': 'Kanem-Bornu Empire'}),
    ]),
    'galizien-volynien': ('Furstendömet Galizien-Volynien', 'Principality of Galicia–Volhynia', [
        ('Halych-Volhynia occupation', 'galizien-volynien', 'Furstendömet Galizien-Volynien', '#7a5a9a',
         {'en': 'Principality of Galicia–Volhynia'}),
    ]),
    'kungariket-nobatia': ('Kungariket Nobatia', 'Nobatia', [
        ('Nobatia', 'kungariket-nobatia', 'Kungariket Nobatia', '#9a7a5a', {'en': 'Nobatia'}),
    ]),
    'angevinska-riket': ('Det angevinska riket', 'Angevin Empire', [
        ('Angevin Empire', 'angevinska-riket', 'Det angevinska riket', '#a04a5a', {'en': 'Angevin Empire'}),
    ]),
    'kazakkhanatet': ('Kazakkhanatet', 'Kazakh Khanate', [
        ('Kazakh Khanate', 'kazakkhanatet', 'Kazakkhanatet', '#4aa0b0', {'en': 'Kazakh Khanate'}),
    ]),
    'furstendomet-moldavien': ('Furstendömet Moldavien', 'Principality of Moldavia', [
        ('Principality of Moldavia', 'furstendomet-moldavien', 'Furstendömet Moldavien', '#5a9a7a', {'en': 'Principality of Moldavia'}),
    ]),
    # Medeltidens luckor, sjunde omgången (#645, DasKrokodils ja 2026-11-13): de största kvarvarande luckorna 500–1500 med
    # provår var 50:e år (tools/tackning_riken.py), där Cliopatrias Wikidata-id är en stat och har svensk etikett.
    # Svenska och engelska namn är Wikidatas etiketter, kontrollerade med SPARQL 2026-11-13.
    'rashidunkalifatet': ('Rashidunkalifatet', 'Rashidun Caliphate', [
        ('Rashidun Caliphate', 'rashidunkalifatet', 'Rashidunkalifatet', '#7a9a5a', {'en': 'Rashidun Caliphate'}),
    ]),
    'majapahitriket': ('Majapahitriket', 'Majapahit', [
        ('Majapahit', 'majapahitriket', 'Majapahitriket', '#b0704a', {'en': 'Majapahit'}),
    ]),
    'chalukyadynastin': ('Chalukyadynastin', 'Chalukya dynasty', [
        ('Chalukya Dynasty', 'chalukyadynastin', 'Chalukyadynastin', '#a05a7a', {'en': 'Chalukya dynasty'}),
    ]),
    'gurjara-pratihara': ('Gurjara-Pratihara', 'Gurjara-Pratihara', [
        ('Gurjara-Pratihara Dynasty', 'gurjara-pratihara', 'Gurjara-Pratihara', '#c0804a', {'en': 'Gurjara-Pratihara'}),
    ]),
    'kara-khanid': ('Khanatet Kara-Khanid', 'Karakhanid Khanate', [
        ('Kara-Khanids', 'kara-khanid', 'Khanatet Kara-Khanid', '#5a8ab0', {'en': 'Karakhanid Khanate'}),
        # Cliopatrias Eastern Kara-Khanids (1046–1138) och Western Karakhanid Khanate (1046–1084, Samarkand) har samma
        # Wikidata-id (Q494354) och läggs till som delar (#645, nionde omgången). Efter 1084 räknar Cliopatria Samarkand till
        # Seldjukriket och sedan Kara-Khitan; det västra khanatet fanns enligt Wikipedia till 1212
        ('Eastern Kara-Khanids', 'kara-khanid-ost', 'Khanatet Kara-Khanid', '#5a8ab0', {'en': 'Karakhanid Khanate'}),
        ('Western Karakhanid Khanate', 'kara-khanid-vast', 'Khanatet Kara-Khanid', '#5a8ab0', {'en': 'Karakhanid Khanate'}),
    ]),
    'dali': ('Dali', 'Dali Kingdom', [
        ('Kingdom of Dali', 'dali', 'Dali', '#8a6ab0', {'en': 'Dali Kingdom'}),
    ]),
    'tughlaqdynastin': ('Tughlaqdynastin', 'Tughlaq dynasty', [
        ('Tughlaq Dynasty', 'tughlaqdynastin', 'Tughlaqdynastin', '#4a9a6a', {'en': 'Tughlaq dynasty'}),
    ]),
    'palariket': ('Palariket', 'Pala Empire', [
        ('Pala Empire', 'palariket', 'Palariket', '#b09a5a', {'en': 'Pala Empire'}),
    ]),
    'xixia': ('Xixia', 'Western Xia', [
        ('Western Xia', 'xixia', 'Xixia', '#9a5a4a', {'en': 'Western Xia'}),
    ]),
    'aq-qoyunlu': ('Aq Qoyunlu', 'Aq Qoyunlu', [
        ('Aq Qoyunlu', 'aq-qoyunlu', 'Aq Qoyunlu', '#6a9aa0', {'en': 'Aq Qoyunlu'}),
    ]),
    'nanzhaoriket': ('Nanzhaoriket', 'Kingdom of Nanzhao', [
        ('Nanzhao', 'nanzhaoriket', 'Nanzhaoriket', '#a07a9a', {'en': 'Kingdom of Nanzhao'}),
    ]),
    'mariniderna': ('Mariniderna', 'Marinid dynasty', [
        ('Marinid Sultanate', 'mariniderna', 'Mariniderna', '#7a8a4a',
         {'en': 'Marinid dynasty', 'plus': [('Almohad Caliphate', 1260, 1343)]}),
    ]),
    # Östgoternas rike (DasKrokodils beslut 2026-11-13): samma svenska namn som i INFLUENCE_NAMES, inte Wikidatas "Ostrogoternas rike"
    'ostgoternas-rike': ('Östgoternas rike', 'Ostrogothic Kingdom', [
        ('Ostrogothic Kingdom', 'ostgoternas-rike', 'Östgoternas rike', '#9a6a5a', {'en': 'Ostrogothic Kingdom'}),
    ]),
    # Antikens luckor, första omgången (#646, DasKrokodils ja 2026-11-13): de största luckorna före 600 enligt
    # tools/tackning_riken.py, där Cliopatrias Wikidata-id är en stat. Svenska och engelska namn är Wikidatas etiketter,
    # kontrollerade med SPARQL 2026-11-13. Cliopatrias Western Jin (265–425) har Wikidatas hela Jindynasti (Q7352, 266–420),
    # som har samma namn som jurchenernas Jindynasti (Q5066, 1115–1234); den får därför årtalen i namnet, som i
    # Wikipedias titel "Jin dynasty (266–420)". Mellersta riket ligger i gruppen 'egypten' ovan.
    'xiongnu': ('Xiongnu', 'Xiongnu', [
        ('Xiongnu', 'xiongnu', 'Xiongnu', '#8a6a3a', {'en': 'Xiongnu'}),
    ]),
    'jindynastin-266-420': ('Jindynastin (266–420)', 'Jin dynasty (266–420)', [
        ('Western Jin', 'jindynastin-266-420', 'Jindynastin (266–420)', '#c08a5a', {'en': 'Jin dynasty (266–420)'}),
    ]),
    'kushan': ('Kushan', 'Kushan Empire', [
        ('Kushan Empire', 'kushan', 'Kushan', '#7a5aa0', {'en': 'Kushan Empire'}),
    ]),
    'satavahana': ('Satavahana', 'Satavahana dynasty', [
        ('Satavahana Dynasty', 'satavahana', 'Satavahana', '#5aa07a', {'en': 'Satavahana dynasty'}),
    ]),
    'kush': ('Kush', 'Kingdom of Kush', [
        ('Kingdom of Kush', 'kush', 'Kush', '#a0603a', {'en': 'Kingdom of Kush'}),
    ]),
    # Ptolemaiska riket börjar 305 f.Kr. enligt Wikidata (Q2320005, 305–30 f.Kr.). Cliopatria lägger posten "Ptolemaic Kingdom"
    # redan på 331–324 f.Kr. och täcker då Alexanders erövringar ända till Indus, medan "Macedonian Empire" samma år bara är
    # Makedonien; geografens granskning inför v6.3.0 (2026-11-13). Åren klipps därför till Wikidatas start, och
    # posterna 331–324 f.Kr. läggs till Makedoniska riket (#1382). Slutåret är Cliopatrias: -28 där, 28 f.Kr., astronomiskt -27 (#1989).
    'ptolemaiska-riket': ('Ptolemaiska riket', 'Ptolemaic Kingdom', [
        ('Ptolemaic Kingdom', 'ptolemaiska-riket', 'Ptolemaiska riket', '#4a7ab0', {'en': 'Ptolemaic Kingdom', 'years': (-304, -27)}),
    ]),
    'mitanni': ('Mitanni', 'Mitanni', [
        ('Mitanni', 'mitanni', 'Mitanni', '#b05a6a', {'en': 'Mitanni'}),
    ]),
    'vastra-regionernas-protektorat': ('De västra regionernas protektorat', 'Protectorate of the Western Regions', [
        ('Protectorate of the Western Regions', 'vastra-regionernas-protektorat', 'De västra regionernas protektorat', '#6a9a8a',
         {'en': 'Protectorate of the Western Regions'}),
    ]),
    # Antikens luckor, andra omgången (#646, 2026-11-20): de största kvarvarande luckorna före 500 enligt
    # tools/tackning_riken.py (provår var 50:e år), där Cliopatrias Wikidata-id är en stat (SPARQL 2026-11-20). Svenska
    # namn är svenska Wikipedias titlar (avsnitt 4 regel 1 i docs/ordlista-oversattning.md), utom Himyaritiska riket:
    # artikeln "Himyariter" handlar om folket och kallar staten "det himyaritiska riket". Western Satraps saknar svensk
    # etikett och artikel och har det engelska namnet enligt beslutet 2026-11-12. `years` klipper bort Cliopatrias år
    # utanför källornas spann (engelska Wikipedia och Wikidata): Kungariket Armenien till 428 (Cliopatrias poster 451–489
    # och 638–646 ligger efter rikets slut; 208–207 f.Kr. är Cliopatrias yta bara 294 km² inne i riket och hoppas över med
    # `skip`, efter geografens granskning i PR #2042), Himyar till 533 (Wikipedia 575 eller 578, Wikidata 525; Cliopatrias
    # 534–576 är bara 167 km² och 577–601 ligger efter båda), Western Satraps till 415 (Cliopatrias 476–489 är utan yta), Shunga till 73 f.Kr., Funan
    # till 627, Shang till 1046 f.Kr. och Östra Wu till 222–280 (Cliopatria har Sun Quans område redan från 207).
    # Cliopatrias -N är N f.Kr. och `years` är astronomiska år (#1989).
    'chu': ('Chu', 'Chu', [
        ('Chu', 'chu', 'Chu', '#b0603a', {'en': 'Chu'}),
    ]),
    'western-satraps': ('Western Satraps', 'Western Satraps', [
        ('Western Satraps', 'western-satraps', 'Western Satraps', '#9a7a3a', {'en': 'Western Satraps', 'years': (43, 415)}),
    ]),
    'zhoudynastin': ('Zhoudynastin', 'Zhou dynasty', [
        ('Zhou Dynasty', 'zhoudynastin', 'Zhoudynastin', '#a04a4a', {'en': 'Zhou dynasty'}),
    ]),
    'kungariket-armenien': ('Kungariket Armenien', 'Kingdom of Armenia', [
        ('Kingdom of Armenia', 'kungariket-armenien', 'Kungariket Armenien', '#c07a3a', {'en': 'Kingdom of Armenia', 'years': (-325, 428),
         'skip': [(-207, -206)]}),
    ]),
    'himyaritiska-riket': ('Himyaritiska riket', 'Himyar', [
        ('Himyarite Kingdom', 'himyaritiska-riket', 'Himyaritiska riket', '#5a8a6a', {'en': 'Himyar', 'years': (-109, 533)}),
    ]),
    'liu-song': ('Liu Song', 'Liu Song dynasty', [
        ('Liu Song Dynasty', 'liu-song', 'Liu Song', '#6a7aa0', {'en': 'Liu Song dynasty'}),
    ]),
    'sunga': ('Sunga', 'Shunga Empire', [
        ('Shunga Empire', 'sunga', 'Sunga', '#8aa05a', {'en': 'Shunga Empire', 'years': (-169, -72)}),
    ]),
    'funan': ('Funan', 'Funan', [
        ('Funan', 'funan', 'Funan', '#4a9a8a', {'en': 'Funan', 'years': (51, 627)}),
    ]),
    'cao-wei': ('Cao Wei', 'Cao Wei', [
        ('Cao Wei', 'cao-wei', 'Cao Wei', '#7a5a8a', {'en': 'Cao Wei'}),
    ]),
    'grekisk-baktriska-riket': ('Grekisk-baktriska riket', 'Greco-Bactrian Kingdom', [
        ('Greco-Bactrian Kingdom', 'grekisk-baktriska-riket', 'Grekisk-baktriska riket', '#4a6ab0', {'en': 'Greco-Bactrian Kingdom'}),
    ]),
    'shangdynastin': ('Shangdynastin', 'Shang dynasty', [
        ('Shang Dynasty', 'shangdynastin', 'Shangdynastin', '#a08a3a', {'en': 'Shang dynasty', 'years': (-1599, -1045)}),
    ]),
    'ostra-wu': ('Östra Wu', 'Eastern Wu', [
        ('Eastern Wu', 'ostra-wu', 'Östra Wu', '#3a8a5a', {'en': 'Eastern Wu', 'years': (222, 280)}),
    ]),
    # Rikesomgång 3 för antiken och medeltidens luckor (#646, #645, 2026-11-30): Afrika och Asien före mer Europa, bland
    # de största kvarvarande luckorna enligt tools/tackning_riken.py där Wikidata-id:t är en stat (Special:EntityData
    # 2026-11-30: historical country, kingdom, sultanate, empire eller sovereign state). Årtalen är jämförda mot engelska
    # Wikipedia och Wikidata; `years` klipper bort Cliopatrias år efter båda källornas slut: Pontus till 62 (Cliopatria
    # till 67), Lydien till 546 f.Kr. (Cliopatria till 541 f.Kr.), Khwarezmiderna till 1231 (Cliopatria till 1235),
    # Rumsultanatet till 1308 (Wikipedia 1308, Wikidata 1307; Cliopatria till 1313), Ayutthaya till 1767 (Cliopatria
    # till 1768) och Fristaten Island till 1262 (Cliopatria till 1271). Khwarezmiderna: Cliopatrias `Khwarezmid Dynasty`
    # pekar på dynastin (Q486918) och `Khwarezmid Empire` på riket (Q63134381, omkring 1077–1231); båda delarna får rikets
    # id. Svenska namn är Wikidatas etiketter och svenska Wikipedias titlar utan förtydligande parentes; Sultanatet Ifat
    # saknar svensk etikett och artikel och har en egen översättning som Kungariket Lavo (#1702). Takrur saknar svensk
    # etikett och har originalnamnet. Cliopatrias -N läses som N f.Kr. (#1989).
    'mauretania': ('Mauretania', 'Mauretania', [
        ('Mauretania', 'mauretania', 'Mauretania', '#a0703a', {'en': 'Mauretania'}),
    ]),
    'sultanatet-ifat': ('Sultanatet Ifat', 'Sultanate of Ifat', [
        ('Ifat Sultanate', 'sultanatet-ifat', 'Sultanatet Ifat', '#5a9a7a', {'en': 'Sultanate of Ifat'}),
    ]),
    'takrur': ('Takrur', 'Takrur', [
        ('Takrur', 'takrur', 'Takrur', '#9a6a4a', {'en': 'Takrur'}),
    ]),
    'adal': ('Adal', 'Adal Sultanate', [
        ('Adal Sultanate', 'adal', 'Adal', '#4a8a9a', {'en': 'Adal Sultanate'}),
    ]),
    'pontus': ('Pontus', 'Kingdom of Pontus', [
        ('Kingdom of Pontus', 'pontus', 'Pontus', '#8a4a7a', {'en': 'Kingdom of Pontus', 'years': (-280, 62)}),
    ]),
    'lydien': ('Lydien', 'Lydia', [
        ('Lydia', 'lydien', 'Lydien', '#b08a3a', {'en': 'Lydia', 'years': (-699, -545)}),
    ]),
    'khwarezmiderna': ('Khwarezmiderna', 'Khwarazmian Empire', [
        (['Khwarezmid Dynasty', 'Khwarezmid Empire'], 'khwarezmiderna', 'Khwarezmiderna', '#6a8a3a',
         {'en': 'Khwarazmian Empire', 'wikidata': 'Q63134381', 'years': (1094, 1231)}),
    ]),
    'rumsultanatet': ('Rumsultanatet', 'Sultanate of Rum', [
        ('Sultanate of Rum', 'rumsultanatet', 'Rumsultanatet', '#3a6a9a', {'en': 'Sultanate of Rum', 'years': (1094, 1308)}),
    ]),
    'ayutthaya': ('Ayutthaya', 'Ayutthaya Kingdom', [
        ('Ayutthaya Kingdom', 'ayutthaya', 'Ayutthaya', '#c08a4a', {'en': 'Ayutthaya Kingdom', 'years': (1352, 1767)}),
    ]),
    'fristaten-island': ('Fristaten Island', 'Icelandic Commonwealth', [
        ('Icelandic Commonwealth', 'fristaten-island', 'Fristaten Island', '#5a7aa0', {'en': 'Icelandic Commonwealth', 'years': (936, 1262)}),
    ]),
    # Medeltidens luckor, åttonde omgången (#645, DasKrokodils ja 2026-11-13): Cliopatrias Wikidata-id är en stat men
    # saknar svensk etikett (SPARQL 2026-11-13), så namnet är det engelska enligt beslutet 2026-11-12. Cliopatrias
    # Oirat Confederation (1619–1676) har samma Wikidata-id som Four Oirats men ligger utanför Wikidatas spann (1399–1628)
    # och väntar.
    'four-oirats': ('Four Oirats', 'Four Oirats', [
        ('Four Oirats', 'four-oirats', 'Four Oirats', '#7a6ab0', {'en': 'Four Oirats'}),
    ]),
    'western-chalukya-empire': ('Västra Chalukyariket', 'Western Chalukya Empire', [
        ('Western Chalukya Empire', 'western-chalukya-empire', 'Västra Chalukyariket', '#b07a6a', {'en': 'Western Chalukya Empire'}),
    ]),
    'pagan-kingdom': ('Kungariket Pagan', 'Pagan kingdom', [
        ('Pagan Kingdom', 'pagan-kingdom', 'Kungariket Pagan', '#9aa04a', {'en': 'Pagan kingdom'}),
    ]),
    'rasulid-dynasty': ('Rasuliderna', 'Rasulid dynasty', [
        ('Rasulid Dynasty', 'rasulid-dynasty', 'Rasuliderna', '#4a8aa0', {'en': 'Rasulid dynasty'}),
    ]),
    'chola-empire': ('Cholariket', 'Chola Empire', [
        ('Chola Empire', 'chola-empire', 'Cholariket', '#c0704a', {'en': 'Chola Empire'}),
    ]),
    # Medeltidens luckor, nionde omgången (#645, 2026-11-20): de största kvarvarande luckorna 500–1500 med provår var 50:e år
    # (tools/tackning_riken.py), där Cliopatrias Wikidata-id är en stat (SPARQL 2026-11-20). Svenska namn är Wikidatas svenska
    # etiketter, utom Aragoniska kronan (svenska Wikipedias titel; etiketten är "Aragonska kronan"). Balhae saknar svensk
    # etikett och artikel och har det engelska namnet (beslutet 2026-11-12). Kungariket Lavo, Seunadynastin (Cliopatrias Yadava
    # Dynasty) och Chaulukyadynastin saknar också svensk etikett och artikel (svenska Wikipedia sökt 2026-11-20); det engelska
    # namnet stoppas av provet mot engelska namn i name.sv (#1702), så namnet är det engelska med typordet översatt, som
    # Kungariket Pagan och Chalukyadynastin (egen översättning, granskas av historiker och sprak-*); Mamlukdynastin i Delhi heter på engelska som engelska Wikipedias titel,
    # eftersom Wikidatas engelska etikett "Mamluk Sultanate" är samma som Egyptens mamluksultanat. Väntar: Turk Shahis (Q654380
    # är Kabul Shahi, som också omfattar Hindu Shahi), Hamdanid Emirates (Cliopatria 936–1259, Wikidata 890–1004), Sind-Habbari
    # Dynasty (id utan årtal), Ngô Dynasty (Cliopatria 947–1406, Wikidata 939–965), Buyid Dynasty (id är Abbasidkalifatet),
    # Kashmir (id är regionen) och Shan States (en samling).
    'kamarupariket': ('Kamarupariket', 'Kamarupa', [
        ('Kamarupa Kingdom', 'kamarupariket', 'Kamarupariket', '#7aa05a', {'en': 'Kamarupa'}),
    ]),
    'vijayanagar': ('Vijayanagar', 'Vijayanagara Empire', [
        ('Vijayanagara Empire', 'vijayanagar', 'Vijayanagar', '#c08a3a', {'en': 'Vijayanagara Empire'}),
    ]),
    'balhae': ('Balhae', 'Balhae', [
        ('Balhae', 'balhae', 'Balhae', '#5a6ab0', {'en': 'Balhae'}),
    ]),
    'hariphunchai': ('Hariphunchai', 'Haripuñjaya', [
        ('Haripuñjaya', 'hariphunchai', 'Hariphunchai', '#a05aa0', {'en': 'Haripuñjaya'}),
    ]),
    'koguryo': ('Koguryo', 'Goguryeo', [
        # Cliopatrias sista post 674–681 är bara 148 km² vid kusten kring 125,4° Ö 37,7° N och visas inte (geografens
        # granskning av PR #2037); Wikipedia och Wikidata anger att riket föll 668
        ('Goguryeo', 'koguryo', 'Koguryo', '#4a8a6a', {'en': 'Goguryeo', 'years': (-35, 673)}),
    ]),
    'kungariket-lavo': ('Kungariket Lavo', 'Lavo Kingdom', [
        ('Lavo Kingdom', 'kungariket-lavo', 'Kungariket Lavo', '#b05a5a', {'en': 'Lavo Kingdom'}),
    ]),
    'seunadynastin': ('Seunadynastin', 'Seuna dynasty', [
        ('Yadava Dynasty', 'seunadynastin', 'Seunadynastin', '#8a8a3a', {'en': 'Seuna dynasty'}),
    ]),
    'mamlukdynastin-i-delhi': ('Mamlukdynastin i Delhi', 'Mamluk dynasty (Delhi)', [
        ('Mamluk Dynasty', 'mamlukdynastin-i-delhi', 'Mamlukdynastin i Delhi', '#6a5a9a', {'en': 'Mamluk dynasty (Delhi)'}),
    ]),
    'chaulukyadynastin': ('Chaulukyadynastin', 'Chaulukya dynasty', [
        ('Chaulukya Dynasty', 'chaulukyadynastin', 'Chaulukyadynastin', '#3a8aa0', {'en': 'Chaulukya dynasty'}),
    ]),
    'aragoniska-kronan': ('Aragoniska kronan', 'Crown of Aragon', [
        ('Crown of Aragon', 'aragoniska-kronan', 'Aragoniska kronan', '#c0a03a', {'en': 'Crown of Aragon'}),
    ]),
    'idrisider': ('Idrisider', 'Idrisid dynasty', [
        ('Idrisids', 'idrisider', 'Idrisider', '#4aa06a', {'en': 'Idrisid dynasty'}),
    ]),
    # Inre Asien 1500–1800, Afrika 1850 och Tibet 1912–1952 (#1331, ur helganalysen #1289). Svenska och engelska namn är
    # Wikidatas etiketter, utom Khedivatet Egypten (svenska Wikipedias titel; etiketten "Khedivet" ser ut som ett skrivfel)
    # och gruppen Egypten under ätten Muhammed Ali (Wikidatas namn på ätten, Q142913, som ersätter Cliopatrias id Q3057606,
    # en historieartikel; de och es är egna översättningar byggda på Q142913:s etiketter, fr är franska Wikipedias titel för Q3057606).
    # Mogulistan: Cliopatria delar khanatet i en östra och en västra del 1519; alla tre har samma Wikidata-id och samma namn.
    # Tibet (Q2444884): bara 1912–1951; efter 1951 följer kartan Sveriges hållning (DasKrokodils beslut 2026-11-14).
    # Tibet 1363–1793 väntar, eftersom Cliopatrias id där är "Tibets historia"
    # (beslut 2026-11-07-riken-namn-645). Tibet erkändes nästan inte av någon stat; 1912–1951 visas det som i
    # Cliopatria med en not, och 1952 lämnas tomt (docs/omstridda-granser.md).
    'dzungarkhanatet': ('Dzungarkhanatet', 'Dzungar Khanate', [
        ('Dzungar Khanate', 'dzungarkhanatet', 'Dzungarkhanatet', '#9a7a4a', {'en': 'Dzungar Khanate'}),
    ]),
    'mogulistan': ('Mogulistan', 'Moghulistan', [
        ('Moghulistan', 'mogulistan', 'Mogulistan', '#5a9a8a', {'en': 'Moghulistan'}),
        ('Eastern Moghulistan', 'mogulistan-ost', 'Mogulistan', '#5a9a8a', {'en': 'Moghulistan'}),
        ('Western Moghulistan', 'mogulistan-vast', 'Mogulistan', '#5a9a8a', {'en': 'Moghulistan'}),
    ]),
    'tibet': ('Tibet', 'Tibet', [
        ('Tibet', 'tibet', 'Tibet', '#b0604a', {'en': 'Tibet', 'wikidata': 'Q2444884', 'years': (1912, 1951)}),
    ]),
    'tibet-aldre': ('Tibet före 1912', 'Tibet before 1912', [
        ('Tibet', 'tibet-aldre', 'Tibet före 1912', '#b0604a', {'en': 'Tibet before 1912', 'wikidata': 'Q521263', 'years': (1363, 1793)}),
    ]),
    'khoshut-khanatet': ('Khoshutkhanatet', 'Khoshut Khanate', [
        ('Khoshut Khanate', 'khoshut-khanatet', 'Khoshutkhanatet', '#6a8a9a', {'en': 'Khoshut Khanate', 'wikidata': 'Q10921634'}),
    ]),
    'oiratforbundet': ('Oiratförbundet', 'Oirat Confederation', [
        ('Oirat Confederation', 'oiratforbundet', 'Oiratförbundet', '#8a7ab0', {'en': 'Oirat Confederation', 'wikidata': 'Q4332415'}),
    ]),
    'tumed': ('Tümed', 'Tümed', [
        ('Tümed', 'tumed', 'Tümed', '#a08a5a', {'en': 'Tümed', 'wikidata': 'Q3402317'}),
    ]),
    'saadi-sultanatet': ('Saadiska sultanatet', 'Saadi Sultanate', [
        ('Saadi Sultanate', 'saadi-sultanatet', 'Saadiska sultanatet', '#6a9a5a', {'en': 'Saadi Sultanate', 'wikidata': 'Q1136188'}),
    ]),
    # Omgång 2 av Riken (#1714, #1388, 2026-12-04): Polen–Litauen 1450–1793 och Peru-bolivianska konfederationen. Cliopatria
    # ritar unionen 1450–1571 som `House of Jagiellon` (Wikidata Q194355, den jagellonska ätten; namnet är Wikidatas etikett,
    # eftersom Cliopatria anger det id:t för posten) och 1572–1793 som `Polish-Lithuanian Commonwealth`. Polen och Litauen har egna delar
    # till och med 1449 (kungariket-polen, storfurstendomet-litauen).
    'jagellonska-atten': ('Jagellonska ätten', 'Jagiellonian dynasty', [
        ('House of Jagiellon', 'jagellonska-atten', 'Jagellonska ätten', '#b0507a', {'en': 'Jagiellonian dynasty'}),
    ]),
    'polsk-litauiska-samvaldet': ('Polsk-litauiska samväldet', 'Polish–Lithuanian Commonwealth', [
        ('Polish-Lithuanian Commonwealth', 'polsk-litauiska-samvaldet', 'Polsk-litauiska samväldet', '#c06a8a',
         {'en': 'Polish–Lithuanian Commonwealth'}),
    ]),
    'peru-bolivianska-konfederationen': ('Peru-bolivianska konfederationen', 'Peru–Bolivian Confederation', [
        ('Peru-Bolivian Confederation', 'peru-bolivianska-konfederationen', 'Peru-bolivianska konfederationen', '#a0704a',
         {'en': 'Peru–Bolivian Confederation'}),
    ]),
    # Omgång 3 (#1331, 2026-12-02). Små nogajhorden är Cliopatrias Small Horde 1564–1737 (Wikipedia: Lesser Nogai Horde,
    # utbruten omkring 1557); Cliopatrias Wikidata-id för den är Nogajhordens (Q631210), så inget id anges här.
    # Regentskapet Alger visas bara till 1829: Wikipedia anger 1516–1830, och Cliopatrias poster 1830–1845 följer den
    # franska erövringen. Karamanlidynastin, Ségou (Cliopatrias Bamana Empire), Massina och Majeerteen visas med
    # Cliopatrias år; Wikipedias år står i respektive faktaruta.
    'lilla-nogajhorden': ('Lilla nogajhorden', 'Lesser Nogai Horde', [
        ('Small Horde', 'lilla-nogajhorden', 'Lilla nogajhorden', '#b09a6a', {'en': 'Lesser Nogai Horde'}),
    ]),
    'lundariket': ('Lundariket', 'Lunda Empire', [
        ('Kingdom of Lunda', 'lundariket', 'Lundariket', '#8a6a3a', {'en': 'Lunda Empire', 'wikidata': 'Q1796223'}),
    ]),
    'karamanlidynastin': ('Karamanlidynastin i Tripoli', 'Karamanli dynasty', [
        ('Karamanli Dynasty', 'karamanlidynastin', 'Karamanlidynastin i Tripoli', '#9a7a4a', {'en': 'Karamanli dynasty', 'wikidata': 'Q1929987'}),
    ]),
    'regentskapet-alger': ('Regentskapet Alger', 'Regency of Algiers', [
        ('Regency of Algiers', 'regentskapet-alger', 'Regentskapet Alger', '#4a8a6a', {'en': 'Regency of Algiers', 'wikidata': 'Q3045696', 'years': (1706, 1829)}),
    ]),
    'segou-riket': ('Bamanariket (Ségou)', 'Ségou Empire', [
        ('Bamana Empire', 'segou-riket', 'Bamanariket (Ségou)', '#a87a5a', {'en': 'Ségou Empire', 'wikidata': 'Q762084'}),
    ]),
    'massinariket': ('Massinariket (Hamdullahi)', 'Massina Empire', [
        ('Massina Empire', 'massinariket', 'Massinariket (Hamdullahi)', '#7a9a6a', {'en': 'Massina Empire', 'wikidata': 'Q635394'}),
    ]),
    'majeerteen': ('Majeerteensultanatet', 'Majeerteen Sultanate', [
        ('Majeerteen Sultanate', 'majeerteen', 'Majeerteensultanatet', '#9a8a4a', {'en': 'Majeerteen Sultanate', 'wikidata': 'Q2257830'}),
    ]),
    # Omgång 4 (#1331, 2026-12-02): Eurasiens stäpp, Sydostasien, Indien, Persien och Himalaya 1500–1800. Cliopatrias Wikidata-id
    # för First Toungoo Empire, Zand Dynasty och Afsharid Iran anges inte (ovanliga id som inte har kontrollerats).
    # Sur-riket visas bara 1540–1556: Wikipedia anger 1538/1540–1556, medan Cliopatrias poster går till 1594.
    'krimkhanatet': ('Krimkhanatet', 'Crimean Khanate', [
        ('Crimean Khanate', 'krimkhanatet', 'Krimkhanatet', '#6a8f9f', {'en': 'Crimean Khanate', 'wikidata': 'Q160440'}),
    ]),
    'forsta-toungoo-riket': ('Första Toungooriket', 'First Toungoo Empire', [
        ('First Toungoo Empire', 'forsta-toungoo-riket', 'Första Toungooriket', '#b0703a', {'en': 'First Toungoo Empire'}),
    ]),
    'lan-xang': ('Lan Xang', 'Lan Xang', [
        ('Lan Xang', 'lan-xang', 'Lan Xang', '#a85a6a', {'en': 'Lan Xang', 'wikidata': 'Q853477'}),
    ]),
    'zanddynastin': ('Zanddynastin', 'Zand dynasty', [
        ('Zand Dynasty', 'zanddynastin', 'Zanddynastin', '#6a9a7a', {'en': 'Zand dynasty'}),
    ]),
    'afsharidernas-iran': ('Afsharidernas Iran', 'Afsharid Iran', [
        ('Afsharid Iran', 'afsharidernas-iran', 'Afsharidernas Iran', '#7a7ab0', {'en': 'Afsharid Iran'}),
    ]),
    'sur-riket': ('Sur-riket', 'Sur Empire', [
        ('Sur Empire', 'sur-riket', 'Sur-riket', '#b08a4a', {'en': 'Sur Empire', 'wikidata': 'Q373650', 'years': (1540, 1556)}),
    ]),
    'bijapursultanatet': ('Bijapursultanatet', 'Bijapur Sultanate', [
        ('Bijapur Sultanate', 'bijapursultanatet', 'Bijapursultanatet', '#8a5a9a', {'en': 'Bijapur Sultanate', 'wikidata': 'Q83821'}),
    ]),
    'golcondasultanatet': ('Golcondasultanatet', 'Golconda Sultanate', [
        ('Golconda Sultanate', 'golcondasultanatet', 'Golcondasultanatet', '#5a8aa8', {'en': 'Golconda Sultanate', 'wikidata': 'Q1148042'}),
    ]),
    'gorkha': ('Kungariket Gorkha', 'Gorkha Kingdom', [
        ('Gorkha Kingdom', 'gorkha', 'Kungariket Gorkha', '#9a6a4a', {'en': 'Gorkha Kingdom', 'wikidata': 'Q3332217'}),
    ]),
    'konbaungdynastin': ('Konbaungdynastin', 'Konbaung dynasty', [
        ('Konbaung Dynasty', 'konbaungdynastin', 'Konbaungdynastin', '#c08a5a', {'en': 'Konbaung dynasty', 'wikidata': 'Q1062422'}),
    ]),
    # Omgång 5 (#1331, 2026-12-04): största kvarvarande luckor 1500–1800 i Sydostasien och Indien enligt mätningen 2026-12-04.
    # Årtalen är Cliopatrias och jämförda med Wikidata (P571/P576); Malacka och Aceh begränsas med years eftersom
    # Cliopatrias poster fortsätter efter det att sultanatet upphörde (Malacka 1511, Aceh 1903).
    'sultanatet-johor': ('Sultanatet Johor', 'Johor Sultanate', [
        ('Sultanate of Johor', 'sultanatet-johor', 'Sultanatet Johor', '#6a9a8a', {'en': 'Johor Sultanate'}),
    ]),
    'sultanatet-aceh': ('Sultanatet Aceh', 'Aceh Sultanate', [
        ('Sultanate of Aceh', 'sultanatet-aceh', 'Sultanatet Aceh', '#8a6a9a', {'en': 'Aceh Sultanate', 'years': (1516, 1903)}),
    ]),
    'sultanatet-banten': ('Sultanatet Banten', 'Banten Sultanate', [
        ('Sultanate of Banten', 'sultanatet-banten', 'Sultanatet Banten', '#9a8a6a', {'en': 'Banten Sultanate'}),
    ]),
    'sultanatet-malacka': ('Sultanatet Malacka', 'Malacca Sultanate', [
        ('Sultanate of Malacca', 'sultanatet-malacka', 'Sultanatet Malacka', '#5a8aa0', {'en': 'Malacca Sultanate', 'years': (1459, 1511)}),
    ]),
    'mrauk-u': ('Mrauk U (Arakan)', 'Kingdom of Mrauk U', [
        ('Kingdom of Mrauk U', 'mrauk-u', 'Mrauk U (Arakan)', '#a08a5a', {'en': 'Kingdom of Mrauk U'}),
    ]),
    'kungariket-mysore': ('Kungariket Mysore', 'Kingdom of Mysore', [
        ('Kingdom of Mysore', 'kungariket-mysore', 'Kungariket Mysore', '#b07a5a', {'en': 'Kingdom of Mysore'}),
    ]),
    'hotakidynastin': ('Hotakidynastin', 'Hotak dynasty', [
        ('Hotaki Dynasty', 'hotakidynastin', 'Hotakidynastin', '#7a9a5a', {'en': 'Hotak dynasty'}),
    ]),
    'trinh-herrarna': ('Trịnh-herrarna', 'Trịnh lords', [
        ('Trịnh lords', 'trinh-herrarna', 'Trịnh-herrarna', '#a05a6a', {'en': 'Trịnh lords'}),
    ]),
    'nguyen-herrarna': ('Nguyễn-herrarna', 'Nguyễn lords', [
        ('Nguyễn lords', 'nguyen-herrarna', 'Nguyễn-herrarna', '#5a9a7a', {'en': 'Nguyễn lords'}),
    ]),
    # Omgång 7 (#1331, 2026-12-04): dekkansultanaten, Madurai, Mataram, Ya'rubi, Jambi, Maguindanao och Thonburi.
    # Årtalen är Cliopatrias och jämförda med Wikidata (P571/P576); skillnaderna står i varje grupps mapNote.
    # Omgång 9 (#1331): antikens och nyare tidens luckor i Främre Orienten, Afrika och Amerika. Mayakulturen och zapotekerna är
    # områden som inte är stater (areaKind, #1300, beslutet 2026-11-13); de märks för hand i index.json. Median Kingdom (Wikidata:
    # en dynasti utan årtal), Gothia, Lysimachus (en person), Nabataeans och Haudenosaunee (folk) väntar på rätt Wikidata-post.
    # New France och New Netherland är med inte: Cliopatrias polygoner är hela de franska respektive nederländska atlantkolonierna
    # (Karibien, Guyana, Brasilien, Västafrika), inte bara Nordamerika, och skulle ge fel bild under de namnen.
    'elam': ('Elam', 'Elam', [
        ('Elam', 'elam', 'Elam', '#b07a4a', {'en': 'Elam'}),
    ]),
    'babylonien': ('Babylonien', 'Babylonia', [
        ('Babylonia', 'babylonien', 'Babylonien', '#a0508a', {'en': 'Babylonia'}),
    ]),
    'frygien': ('Frygien', 'Phrygia', [
        ('Phrygia', 'frygien', 'Frygien', '#9a8a5a', {'en': 'Phrygia'}),
    ]),
    'vandalriket': ('Vandalriket', 'Vandal Kingdom', [
        ('Vandal Kingdom', 'vandalriket', 'Vandalriket', '#7a6ab0', {'en': 'Vandal Kingdom'}),
    ]),
    'republiken-natalia': ('Republiken Natalia', 'Natalia Republic', [
        ('Natalia Republic', 'republiken-natalia', 'Republiken Natalia', '#c08a4a', {'en': 'Natalia Republic', 'years': (1840, 1843)}),
    ]),
    'sydafrikanska-republiken': ('Sydafrikanska republiken', 'South African Republic', [
        ('South African Republic', 'sydafrikanska-republiken', 'Sydafrikanska republiken', '#5a9a5a', {'en': 'South African Republic'}),
    ]),
    'oranjefristaten': ('Oranjefristaten', 'Orange Free State', [
        ('Free Orange State', 'oranjefristaten', 'Oranjefristaten', '#d08a3a', {'en': 'Orange Free State'}),
    ]),
    'mayakulturen': ('Mayakulturen', 'Maya civilization', [
        (['Mayan City-States', 'Later Mayan City-States'], 'mayakulturen', 'Mayakulturen', '#6aa07a', {'en': 'Maya civilization', 'wikidata': 'Q28567'}),
    ]),
    'zapotec': ('Zapotec civilization', 'Zapotec civilization', [
        ('Zapotec Civilization', 'zapotec', 'Zapotec civilization', '#a07a9a', {'en': 'Zapotec civilization', 'wikidata': 'Q844750'}),
    ]),
    'sultanatet-ahmednagar': ('Ahmednagarsultanatet', 'Ahmadnagar Sultanate', [
        ('Ahmadnagar Sultanate', 'sultanatet-ahmednagar', 'Ahmednagarsultanatet', '#8a7a9a', {'en': 'Ahmadnagar Sultanate'}),
    ]),
    'sultanatet-bidar': ('Sultanatet Bidar', 'Bidar Sultanate', [
        ('Bidar Sultanate', 'sultanatet-bidar', 'Sultanatet Bidar', '#7a9a8a', {'en': 'Bidar Sultanate'}),
    ]),
    'sultanatet-berar': ('Sultanatet Berar', 'Berar Sultanate', [
        ('Berar Sultanate', 'sultanatet-berar', 'Sultanatet Berar', '#9a8a7a', {'en': 'Berar Sultanate'}),
    ]),
    'madurai-nayakerna': ('Madurai-nayakerna', 'Madurai Nayak dynasty', [
        ('Nayaks of Madurai', 'madurai-nayakerna', 'Madurai-nayakerna', '#a07a6a', {'en': 'Madurai Nayak dynasty'}),
    ]),
    'sultanatet-mataram': ('Sultanatet Mataram', 'Mataram Sultanate', [
        ('Mataram Sultanate', 'sultanatet-mataram', 'Sultanatet Mataram', '#6a9a9a', {'en': 'Mataram Sultanate'}),
    ]),
    'yarubidynastin': ('Yarubidynastin', 'Yaruba dynasty', [
        ('Yarubid dynasty', 'yarubidynastin', 'Yarubidynastin', '#9a7a5a', {'en': 'Yaruba dynasty'}),
    ]),
    'sultanatet-jambi': ('Sultanatet Jambi', 'Jambi Sultanate', [
        ('Sultanate of Jambi', 'sultanatet-jambi', 'Sultanatet Jambi', '#7a9a6a', {'en': 'Jambi Sultanate'}),
    ]),
    'sultanatet-maguindanao': ('Sultanatet Maguindanao', 'Sultanate of Maguindanao', [
        ('Sultanate of Maguindanao', 'sultanatet-maguindanao', 'Sultanatet Maguindanao', '#a06a8a', {'en': 'Sultanate of Maguindanao', 'years': (1521, 1608)}),
    ]),
    'thonburi': ('Kungariket Thonburi', 'Thonburi Kingdom', [
        ('Thonburi Kingdom', 'thonburi', 'Kungariket Thonburi', '#6a8aa0', {'en': 'Thonburi Kingdom'}),
    ]),
    # Omgång 8 (#1331): medeltida Europa och några riken i Nordafrika, Sydostasien och Arabien. Portugal tas bara före 1502, då
    # Portugisiska imperiet (som har Kingdom of Portugal som hemland) tar över; Anurādhapura, Hadhramaut och Avarerna väntar eftersom
    # Cliopatrias Wikidata-id pekar på staden, regionen respektive folket.
    'kungariket-portugal': ('Kungariket Portugal', 'Kingdom of Portugal', [
        ('Kingdom of Portugal', 'kungariket-portugal', 'Kungariket Portugal', '#4aa070', {'en': 'Kingdom of Portugal', 'years': (1147, 1501)}),
    ]),
    'kungariket-kastilien': ('Kungariket Kastilien', 'Kingdom of Castile', [
        ('Kingdom of Castile', 'kungariket-kastilien', 'Kungariket Kastilien', '#c0a04a', {'en': 'Kingdom of Castile'}),
    ]),
    'kungariket-leon': ('Kungariket León', 'Kingdom of León', [
        ('Kingdom of León', 'kungariket-leon', 'Kungariket León', '#a07a4a', {'en': 'Kingdom of León'}),
    ]),
    'kyrkostaten': ('Kyrkostaten', 'Papal States', [
        ('Papal States', 'kyrkostaten', 'Kyrkostaten', '#d0b04a', {'en': 'Papal States'}),
    ]),
    'valakiet': ('Valakiet', 'Wallachia', [
        ('Principality of Wallachia', 'valakiet', 'Valakiet', '#b05a4a', {'en': 'Wallachia', 'wikidata': 'Q171393'}),
    ]),
    'zayyaniderna': ('Zayyaniderna', 'Zayyanid dynasty', [
        ('Zayyanid dynasty', 'zayyaniderna', 'Zayyaniderna', '#5a9a6a', {'en': 'Zayyanid dynasty'}),
    ]),
    'champa': ('Champa', 'Champa', [
        ('Chámpa', 'champa', 'Champa', '#c08a5a', {'en': 'Champa', 'wikidata': 'Q216786'}),
    ]),
    'pyu-stadsstaterna': ('Pyu city-states', 'Pyu city-states', [
        ('Pyu City-States', 'pyu-stadsstaterna', 'Pyu city-states', '#9a7ab0', {'en': 'Pyu city-states'}),
    ]),
    # Stadsstater och förbund (#2971, beslut 2026-12-07): areaKind city-states sätts för hand. Aetolian League och Achaean League klipps mot
    # Antigonid Macedonia och Greek City-States, så att ingen yta ritas två gånger. Italian City-States (-91 till -88; Wikipedia-länken och
    # Wikidata Q4115680 gäller medeltidens stadsstater, inte tiden) byggs inte; Peloponnesian League och
    # Second Athenian League byggs (klipps mot Greek City-States). Mätningen står i docs/granskningar/riken-stadsstater-och-forbund-2026-12-07.md.
    'aitoliska-forbundet': ('Aitoliska förbundet', 'Aetolian League', [
        ('Aetolian League', 'aitoliska-forbundet', 'Aitoliska förbundet', '#7a9ab0',
         {'en': 'Aetolian League', 'wikidata': 'Q245273', 'minus': ['Antigonid Macedonia', 'Greek City-States']}),
    ]),
    'achaiska-forbundet': ('Achaiska förbundet', 'Achaean League', [
        ('Achaean League', 'achaiska-forbundet', 'Achaiska förbundet', '#8a9a7a',
         {'en': 'Achaean League', 'wikidata': 'Q244796', 'minus': ['Antigonid Macedonia', 'Greek City-States']}),
    ]),
    'peloponnesiska-forbundet': ('Peloponnesiska förbundet', 'Peloponnesian League', [
        ('Peloponnesian League', 'peloponnesiska-forbundet', 'Peloponnesiska förbundet', '#9a8a6a',
         {'en': 'Peloponnesian League', 'wikidata': 'Q208742', 'minus': ['Greek City-States']}),
    ]),
    'andra-atenska-forbundet': ('Andra atenska förbundet', 'Second Athenian League', [
        ('Second Athenian League', 'andra-atenska-forbundet', 'Andra atenska förbundet', '#6a9a9a',
         {'en': 'Second Athenian League', 'wikidata': 'Q2338980', 'minus': ['Greek City-States']}),
    ]),
    'malla': ('Malla', 'Malla', [
        ('Janapada of Malla', 'malla', 'Malla', '#b08a6a', {'en': 'Malla', 'wikidata': 'Q1376303'}),
    ]),
    'vajji': ('Vajji', 'Vajji', [
        ('Janapada of Vajji', 'vajji', 'Vajji', '#a07a8a', {'en': 'Vajji', 'wikidata': 'Q605199'}),
    ]),
    # Två förbund som är stater, inte stadsstater (#2990, del av #1300; inventeringen i #2971): vanliga grupper utan areaKind.
    # Sikh Confederacy (Q2578028) var ett förbund av misler; Federal League (Q2625228) är Artigas Liga Federal. Svenska namnen är egna
    # översättningar (docs/ordlista-oversattning.md).
    'sikhkonfederationen': ('Sikhkonfederationen', 'Sikh Confederacy', [
        ('Sikh Confederacy', 'sikhkonfederationen', 'Sikhkonfederationen', '#c08a3a', {'en': 'Sikh Confederacy', 'wikidata': 'Q2578028'}),
    ]),
    'liga-federal': ('Liga Federal', 'Federal League', [
        ('Federal League', 'liga-federal', 'Liga Federal', '#5a9ac0', {'en': 'Federal League', 'wikidata': 'Q2625228'}),
    ]),
    'lachmiderna': ('Lachmiderna', 'Lakhmids', [
        ('Lakhmid Kingdom', 'lachmiderna', 'Lachmiderna', '#7a9ab0', {'en': 'Lakhmids'}),
    ]),
    'vladimir-suzdal': ('Vladimir-Suzdal', 'Vladimir-Suzdal', [
        ('Principality of Vladimir-Suzdal', 'vladimir-suzdal', 'Vladimir-Suzdal', '#6a7ab0', {'en': 'Vladimir-Suzdal', 'years': (1294, 1462), 'label': (39.5, 57.8)}),
    ]),
    'mediska-riket': ('Mediska riket', 'Median Kingdom', [
        ('Median Kingdom', 'mediska-riket', 'Mediska riket', '#8a7a9a', {'en': 'Median Kingdom', 'wikidata': 'Q1183338'}),
    ]),
    'skythien': ('Skythien', 'Scythia', [
        ('Scythia', 'skythien', 'Skythien', '#b08a4a', {'en': 'Scythia', 'wikidata': 'Q131802'}),
    ]),
    'yuezhi': ('Yuezhi', 'Yuezhi', [
        ('Yuezhi', 'yuezhi', 'Yuezhi', '#6a8a7a', {'en': 'Yuezhi', 'wikidata': 'Q467985'}),
    ]),
    'hettiterna': ('Hettiterna', 'Hittites', [
        ('Hittites', 'hettiterna', 'Hettiterna', '#a06a4a', {'en': 'Hittites', 'wikidata': 'Q5406'}),
    ]),
    'xianbei': ('Xianbei', 'Xianbei', [
        ('Xianbei', 'xianbei', 'Xianbei', '#7a9a6a', {'en': 'Xianbei', 'wikidata': 'Q861054'}),
    ]),
    'hunnerna': ('Hunnerna', 'Huns', [
        ('Huns', 'hunnerna', 'Hunnerna', '#9a5a5a', {'en': 'Huns', 'wikidata': 'Q45813'}),
    ]),
    'indoskyterna': ('Indoskyterna', 'Indo-Scythians', [
        ('Indo-Scythians', 'indoskyterna', 'Indoskyterna', '#5a7aa0', {'en': 'Indo-Scythians', 'wikidata': 'Q240123'}),
    ]),
    'avarkhanatet': ('Avarkhanatet', 'Avar Khaganate', [
        ('Avar Khaganate', 'avarkhanatet', 'Avarkhanatet', '#a08a5a', {'en': 'Avar Khaganate', 'wikidata': 'Q68962'}),
    ]),
    'lysimachos-rike': ('Lysimachos rike', 'Kingdom of Lysimachus', [
        ('Kingdom of Lysimachus', 'lysimachos-rike', 'Lysimachos rike', '#8a6a8a', {'en': 'Kingdom of Lysimachus', 'wikidata': 'Q32133'}),
    ]),
    # Omgång 10 (#1331): medeltidens och antikens luckor i Europa, Indien, Främre Orienten och Centralamerika. Svenska namn är
    # Wikidatas svenska etiketter. First Spanish Republic (Cliopatria 1873–1876, 985 000 km²) väntar: ytan är större än Spanien och
    # verkar omfatta kolonierna. Kingdom of Italy (medeltiden), Kashmir, Sumerian City-States och Mycenaean Greece väntar på rätt
    # Wikidata-post eller på formatet för kulturområden.
    'khaldjidynastin': ('Khaldjidynastin', 'Khalji dynasty', [
        ('Khalji Dynasty', 'khaldjidynastin', 'Khaldjidynastin', '#b0605a', {'en': 'Khalji dynasty'}),
    ]),
    'andra-bulgariska-riket': ('Andra bulgariska riket', 'Second Bulgarian Empire', [
        ('Second Bulgarian Empire', 'andra-bulgariska-riket', 'Andra bulgariska riket', '#4a9a6a', {'en': 'Second Bulgarian Empire'}),
    ]),
    'furstendomet-smolensk': ('Furstendömet Smolensk', 'Principality of Smolensk', [
        ('Principality of Smolensk', 'furstendomet-smolensk', 'Furstendömet Smolensk', '#6a8ab0', {'en': 'Principality of Smolensk'}),
    ]),
    'republiken-venedig': ('Republiken Venedig', 'Republic of Venice', [
        ('Republic of Venice', 'republiken-venedig', 'Republiken Venedig', '#c0504a', {'en': 'Republic of Venice', 'label': [12.3, 45.5]}),
    ]),
    'kungariket-asturien': ('Kungariket Asturien', 'Kingdom of Asturias', [
        ('Kingdom of Asturias', 'kungariket-asturien', 'Kungariket Asturien', '#7a9a5a', {'en': 'Kingdom of Asturias'}),
    ]),
    'bosporanska-riket': ('Bosporanska riket', 'Bosporan Kingdom', [
        ('Cimmerian Bosporus', 'bosporanska-riket', 'Bosporanska riket', '#5a8a9a', {'en': 'Bosporan Kingdom', 'wikidata': 'Q321371'}),
    ]),
    'centralamerikanska-federationen': ('Centralamerikanska federationen', 'Federal Republic of Central America', [
        ('United Provinces of Central America', 'centralamerikanska-federationen', 'Centralamerikanska federationen', '#4a8ac0',
         {'en': 'Federal Republic of Central America', 'wikidata': 'Q190025'}),
    ]),
    'tjugosjatte-dynastin': ('Egyptens tjugosjätte dynasti', 'Twenty-sixth Dynasty of Egypt', [
        ('Twenty-sixth Dynasty of Egypt', 'tjugosjatte-dynastin', 'Egyptens tjugosjätte dynasti', '#3aa0a8', {'en': 'Twenty-sixth Dynasty of Egypt'}),
    ]),
    'hertigdomet-akvitanien': ('Hertigdömet Akvitanien', 'Duchy of Aquitaine', [
        ('Duchy of Aquitaine', 'hertigdomet-akvitanien', 'Hertigdömet Akvitanien', '#a07a9a', {'en': 'Duchy of Aquitaine'}),
    ]),
    # Omgång 12 (#1331, 2026-12-04): Oghuzer, Buyider, Heianperiodens Japan, Habbaridynastin, Hadramawt, Anuradhapura, Turk Shahi,
    # Indosasaniderna och Ngô-dynastin. Cliopatrias Wikidata-id är fel eller pekar på person, region, stad eller kejsardöme för fem av dem
    # (SPARQL/Special:EntityData 2026-12-04): Oghuz Turks (Q2118293 är Oghuz Khagan; folket är Q494462), Buyid Dynasty (Q12536 är
    # Abbasidkalifatet; Q273874), Hadhramaut (Q1517159 är regionen; kungariket är Q369778), Anurādhapura (Q5724 är staden; kungariket är
    # Q1965597) och Turk Shahis (Q654380 är Kabul Shahi; Turk Shahi är Q39047075). Svenska namn är Wikidatas svenska etiketter där de finns
    # (Oghuzer, Buyider); Hadramawt och Anuradhapurska kungariket får typordet kungariket, resten saknar svensk etikett och artikel.
    'oghuzer': ('Oghuzer', 'Oghuz Turks', [
        ('Oghuz Turks', 'oghuzer', 'Oghuzer', '#8a7a4a', {'en': 'Oghuz Turks', 'wikidata': 'Q494462'}),
    ]),
    'buyider': ('Buyider', 'Buyid dynasty', [
        ('Buyid Dynasty', 'buyider', 'Buyider', '#5a8aa0', {'en': 'Buyid dynasty', 'wikidata': 'Q273874'}),
    ]),
    'heian-japan': ('Heianperiodens Japan', 'Heian Japan', [
        ('Heian Japan', 'heian-japan', 'Heianperiodens Japan', '#b05a7a', {'en': 'Heian Japan'}),
    ]),
    'habbaridynastin': ('Habbaridynastin', 'Habbari dynasty', [
        ('Sind-Habbari Dynasty', 'habbaridynastin', 'Habbaridynastin', '#a0805a', {'en': 'Habbari dynasty', 'years': (860, 1024)}),
    ]),
    'kungariket-hadramawt': ('Kungariket Hadramawt', 'Kingdom of Hadhramaut', [
        ('Hadhramaut', 'kungariket-hadramawt', 'Kungariket Hadramawt', '#a08a3a', {'en': 'Kingdom of Hadhramaut', 'wikidata': 'Q369778'}),
    ]),
    'anuradhapurska-kungariket': ('Anuradhapurska kungariket', 'Anuradhapura Kingdom', [
        ('Anurādhapura', 'anuradhapurska-kungariket', 'Anuradhapurska kungariket', '#7a9a5a', {'en': 'Anuradhapura Kingdom', 'wikidata': 'Q1965597'}),
    ]),
    'turk-shahi': ('Turk Shahi', 'Turk Shahi', [
        ('Turk Shahis', 'turk-shahi', 'Turk Shahi', '#9a5a8a', {'en': 'Turk Shahi', 'wikidata': 'Q39047075', 'years': (665, 870)}),
    ]),
    'indosasaniderna': ('Indosasaniderna', 'Kushano-Sasanian Kingdom', [
        ('Indo-Sasanian Empire', 'indosasaniderna', 'Indosasaniderna', '#5a9a8a', {'en': 'Kushano-Sasanian Kingdom'}),
    ]),
    # Cliopatrias "Ngô Dynasty" (947–1406) är Vietnams norra kärna under flera dynastier, inte bara Ngô (Wikidata 939–965, Cliopatria
    # börjar 947). Gruppen delas efter engelska Wikipedias artikel Đại Việt: Ngô 947–965, Đại Cồ Việt 968–1054 (anarkin 966–967 har
    # ingen stat, Cliopatria har gränsen men den visas inte) och Đại Việt 1054–1406 (Wikipedia: Đại Ngu 1400–1407 under Hồdynastin).
    'medeltida-vietnam': ('Medeltida Vietnam', 'Medieval Vietnam', [
        ('Ngô Dynasty', 'ngo-dynastin', 'Ngô-dynastin', '#c0805a', {'en': 'Ngô dynasty', 'wikidata': 'Q703919', 'years': (947, 965)}),
        ('Ngô Dynasty', 'dai-co-viet', 'Đại Cồ Việt', '#c0805a', {'en': 'Đại Cồ Việt', 'wikidata': 'Q10841085', 'years': (968, 1053)}),
        ('Ngô Dynasty', 'dai-viet', 'Đại Việt', '#c0805a', {'en': 'Đại Việt', 'wikidata': 'Q430309', 'years': (1054, 1406)}),
    ]),
    # Omgång 13 (#1331): Etrusker, saxare (kultur/stamförbund, areaKind sätts för hand), Furstendömet Ungern, Kungariket Arles,
    # Hertigdömet Sandomierz, Kappadokien och Neapel. Scandinavian minor kingdoms (Cliopatria länkar till Vendeltiden och
    # vikingatiden, två arkeologiska perioder) och Gothia (Wikidata-länken är en förgreningssida) väntar.
    'etrusker': ('Etrusker', 'Etruscans', [
        ('Etruscans', 'etrusker', 'Etrusker', '#b0805a', {'en': 'Etruscans', 'wikidata': 'Q17161'}),
    ]),
    'saxare': ('Saxare', 'Saxons', [
        ('Saxons', 'saxare', 'Saxare', '#7a9a6a', {'en': 'Saxons', 'wikidata': 'Q101985'}),
    ]),
    'furstendomet-ungern': ('Furstendömet Ungern', 'Principality of Hungary', [
        ('Principality of Hungary', 'furstendomet-ungern', 'Furstendömet Ungern', '#5a9a7a', {'en': 'Principality of Hungary', 'wikidata': 'Q2899771'}),
    ]),
    'kungariket-arles': ('Kungariket Arles', 'Kingdom of Arles', [
        ('Kingdom of Arles', 'kungariket-arles', 'Kungariket Arles', '#9a7ab0', {'en': 'Kingdom of Arles', 'wikidata': 'Q3271735', 'years': (936, 1033)}),
    ]),
    'hertigdomet-sandomierz': ('Hertigdömet Sandomierz', 'Duchy of Sandomierz', [
        ('Duchy of Sandomierz', 'hertigdomet-sandomierz', 'Hertigdömet Sandomierz', '#b06a7a', {'en': 'Duchy of Sandomierz', 'wikidata': 'Q16933165'}),
    ]),
    'kungariket-kappadokien': ('Kungariket Kappadokien', 'Kingdom of Cappadocia', [
        ('Kingdom of Cappadocia', 'kungariket-kappadokien', 'Kungariket Kappadokien', '#a0805a', {'en': 'Kingdom of Cappadocia', 'wikidata': 'Q29654286'}),
    ]),
    'kungariket-neapel': ('Kungariket Neapel', 'Kingdom of Naples', [
        ('Kingdom of Naples', 'kungariket-neapel', 'Kungariket Neapel', '#c0705a', {'en': 'Kingdom of Naples', 'wikidata': 'Q173065'}),
    ]),
    # Antiken omgång 1 (#646): störst lucka före 500 enligt tools/tackning_riken.py. Namnen är Wikidatas etiketter (Kidariterna som i
    # INFLUENCE_NAMES; Wikidata saknar svensk etikett). Cliopatrias Wikidata-id för Kingdom of Numidia (Q156173) är kungen Jugurtha, så id:t
    # är Wikipedias post för kungariket (Q102679). Mykensk kultur är ett kulturområde (areaKind sätts för hand). Greek City-States (id:t
    # är begreppet polis), Xionites, Sabaeans, Minaeans och Nabataeans (id:na är folkgrupper), Gothia (förgreningssida) och Minyue (Wikidata
    # saknar svensk och spansk etikett) väntar. (Greek City-States, Sabaeans, Nabataeans och Minyue togs i omgång 2, Minaeans som Ma'in i
    # omgång 3.)
    'akkadiska-riket': ('Akkadiska riket', 'Akkadian Empire', [
        ('Akkadian Empire', 'akkadiska-riket', 'Akkadiska riket', '#b08a4a', {'en': 'Akkadian Empire', 'wikidata': 'Q4461035'}),
    ]),
    'indo-grekiska-riken': ('Indo-grekiska riken', 'Indo-Greek Kingdoms', [
        ('Indo-Greeks', 'indo-grekiska-riken', 'Indo-grekiska riken', '#5a7ab0', {'en': 'Indo-Greek Kingdoms', 'wikidata': 'Q215643'}),
    ]),
    'kidariterna': ('Kidariterna', 'Kidarites', [
        ('Kidarites', 'kidariterna', 'Kidariterna', '#9a5a8a', {'en': 'Kidarites', 'wikidata': 'Q26996'}),
    ]),
    'nanyue': ('Nanyue', 'Nanyue', [
        ('Nanyue', 'nanyue', 'Nanyue', '#4a9a6a', {'en': 'Nanyue', 'wikidata': 'Q827040'}),
    ]),
    'numidien': ('Numidien', 'Kingdom of Numidia', [
        ('Kingdom of Numidia', 'numidien', 'Numidien', '#b07a5a', {'en': 'Kingdom of Numidia', 'wikidata': 'Q102679'}),
    ]),
    'kaukasiska-albanien': ('Kaukasiska Albanien', 'Caucasian Albania', [
        ('Caucasian Albania', 'kaukasiska-albanien', 'Kaukasiska Albanien', '#7a9ab0', {'en': 'Caucasian Albania', 'wikidata': 'Q177076'}),
    ]),
    'atropatene': ('Atropatene', 'Atropatene', [
        ('Atropatene', 'atropatene', 'Atropatene', '#a06a5a', {'en': 'Atropatene', 'wikidata': 'Q260437'}),
    ]),
    'mykenska-kulturen': ('Mykenska kulturen', 'Mycenaean Greece', [
        ('Mycenaean Greece', 'mykenska-kulturen', 'Mykenska kulturen', '#c09a6a', {'en': 'Mycenaean Greece', 'wikidata': 'Q181264'}),
    ]),
    'urartu': ('Urartu', 'Urartu', [
        ('Kingdom of Urartu', 'urartu', 'Urartu', '#8a7a4a', {'en': 'Urartu', 'wikidata': 'Q185068'}),
    ]),
    'kungadomet-iberien': ('Kungadömet Iberien', 'Kingdom of Iberia', [
        ('Caucasian Iberia', 'kungadomet-iberien', 'Kungadömet Iberien', '#6a8a5a', {'en': 'Kingdom of Iberia', 'wikidata': 'Q19083'}),
    ]),
    # Antiken omgång 2 (#646): störst lucka före 500 enligt tools/tackning_riken.py. Namnen är Wikidatas etiketter; Grekiska
    # stadsstater (etiketten polis är begreppet) och Minyue (saknar svensk etikett) är egna avledningar (som Khaldjidynastin). Greek City-States är stadsstäder
    # (areaKind city-states, beslutet 2026-11-13) och Olmec Civilization ett kulturområde; areaKind sätts för hand. Cliopatrias
    # Wikidata-id för Yan, Lu och Song pekar på senare stater eller dynastier (Tidigare Yan, Aq Qoyunlu, Songdynastin), för Sabaeans
    # och Nabataeans på folken, så id:na här är Wikipedias poster för staterna och kungarikena. Yan tas bara till 223 f.Kr.; Cliopatrias
    # senare Yan (208–204 f.Kr.) är ett av de arton kungarikena. (Spring and Autumn States) och (Warring States China) är
    # sammanslagningar av delarna, och delarna tas som i omgång 14. Gothia (förgreningssida) och Goths (folket, med en del i
    # södra Sverige 30–153) väntar på ett beslut; Later Zhou (id:t är dynastin 951–960) och Wey (WD sv "Weiguo", utan svensk artikel; namnet behöver skiljas från Staten Wei) väntar.
    'grekiska-stadsstater': ('Grekiska stadsstater', 'Greek city-states', [
        ('Greek City-States', 'grekiska-stadsstater', 'Grekiska stadsstater', '#6a8ab0', {'en': 'Greek city-states', 'wikidata': 'Q148837'}),
    ]),
    'minyue': ('Minyue', 'Minyue', [
        ('Minyue', 'minyue', 'Minyue', '#5a9a8a', {'en': 'Minyue', 'wikidata': 'Q1936158'}),
    ]),
    'saba': ('Saba', 'Sheba', [
        ('Sabaeans', 'saba', 'Saba', '#b08a5a', {'en': 'Sheba', 'wikidata': 'Q216068'}),
    ]),
    'senare-yan': ('Senare Yan', 'Later Yan', [
        ('Later Yan', 'senare-yan', 'Senare Yan', '#7a6aa0', {'en': 'Later Yan', 'wikidata': 'Q1534482'}),
    ]),
    'senare-qin': ('Senare Qin', 'Later Qin', [
        ('Later Qin', 'senare-qin', 'Senare Qin', '#a06a6a', {'en': 'Later Qin', 'wikidata': 'Q1730130'}),
    ]),
    'staten-yan': ('Staten Yan', 'Yan (state)', [
        ('Yan', 'staten-yan', 'Staten Yan', '#6a9a5a', {'en': 'Yan (state)', 'wikidata': 'Q1055713', 'years': (-800, -222)}),
    ]),
    'nabatea': ('Nabatea', 'Nabataean Kingdom', [
        ('Nabataeans', 'nabatea', 'Nabatea', '#a0705a', {'en': 'Nabataean Kingdom', 'wikidata': 'Q11029653'}),
    ]),
    'staten-lu': ('Staten Lu', 'Lu (state)', [
        ('Lu', 'staten-lu', 'Staten Lu', '#8a6a9a', {'en': 'Lu (state)', 'wikidata': 'Q736936'}),
    ]),
    'staten-song': ('Staten Song', 'Song (state)', [
        ('Song', 'staten-song', 'Staten Song', '#5a8a6a', {'en': 'Song (state)', 'wikidata': 'Q1065073'}),
    ]),
    'tjugotredje-dynastin': ('Egyptens tjugotredje dynasti', 'Twenty-third Dynasty of Egypt', [
        ('Twenty-third Dynasty of Egypt', 'tjugotredje-dynastin', 'Egyptens tjugotredje dynasti', '#4a8aa0', {'en': 'Twenty-third Dynasty of Egypt', 'wikidata': 'Q748170'}),
    ]),
    'olmeker': ('Olmeker', 'Olmecs', [
        ('Olmec Civilization', 'olmeker', 'Olmeker', '#9a8a5a', {'en': 'Olmecs', 'wikidata': 'Q135364'}),
    ]),
    # Antiken omgång 3 (#646): störst lucka före 500 enligt tools/tackning_riken.py. Namnen är Wikidatas svenska etiketter (Ma'in,
    # Kadambariket, Norra Liang, Västra Qin, Senare Liang, Antigoniderna, Fenicien, Osrhoëniska riket); Kalabhradynastin (ingen svensk
    # etikett) är en egen avledning som Khaldjidynastin, Staten Han (etiketten "Han") har typordet som Staten Lu, och Staten Wey (etiketten
    # "Weiguo" skiljer den inte från Staten Wei) är en egen avledning med engelska Wikipedias stavning. Cliopatrias id för Han (Q1968654)
    # är Beylik of Saruhan, så id:t här är Wikidatas post för den gamla staten (Q1574130, en del av Sanjin); Han tas bara till 230 f.Kr.
    # (Wikidatas slutår), inte Cliopatrias senare poster med samma namn 208–203 f.Kr. (Phoenician Empire) är en sammanslagning med bara delen
    # Phoenicia, som tas. Xionites och Wusun (folk, utan svensk etikett), Early Pandyas, Early Cholas och Early Cheras (ingen svensk
    # etikett), Eastern Kushans och Southern Xiongnu (fortsättningar på befintliga riken), Cao Cao (id:t är personen), Greek Dark Ages
    # (en period) och Gutian Dynasty (id:t är en lista) väntar. Zheng (Q197598, Wikidata 806–375 f.Kr.) är en kandidat till nästa omgång
    # (rymdes inte i omgången); Gojoseon (Q28405, Cliopatria 197–92 f.Kr., Wikidata 2333–108 f.Kr.) väntar på ett beslut om hur den
    # omstridda början ska visas.
    'main': ("Ma'in", "Ma'in", [
        ('Minaeans', 'main', "Ma'in", '#a07a4a', {'en': "Ma'in", 'wikidata': 'Q1177379'}),
    ]),
    'kadambariket': ('Kadambariket', 'Kadamba dynasty', [
        ('Kadamba Empire', 'kadambariket', 'Kadambariket', '#7a9a4a', {'en': 'Kadamba dynasty', 'wikidata': 'Q1479952'}),
    ]),
    'kalabhradynastin': ('Kalabhradynastin', 'Kalabhra dynasty', [
        ('Kalabhra Dynasty', 'kalabhradynastin', 'Kalabhradynastin', '#9a5a6a', {'en': 'Kalabhra dynasty', 'wikidata': 'Q2572901'}),
    ]),
    'norra-liang': ('Norra Liang', 'Northern Liang', [
        ('Northern Liang', 'norra-liang', 'Norra Liang', '#6a8a9a', {'en': 'Northern Liang', 'wikidata': 'Q1539360'}),
    ]),
    'vastra-qin': ('Västra Qin', 'Western Qin', [
        ('Western Qin', 'vastra-qin', 'Västra Qin', '#9a7a5a', {'en': 'Western Qin', 'wikidata': 'Q1668970'}),
    ]),
    'antigoniderna': ('Antigoniderna', 'Antigonid dynasty', [
        ('Antigonid Macedonia', 'antigoniderna', 'Antigoniderna', '#5a6ab0', {'en': 'Antigonid dynasty', 'wikidata': 'Q237325'}),
    ]),
    'fenicien': ('Fenicien', 'Phoenicia', [
        ('Phoenicia', 'fenicien', 'Fenicien', '#8a4a8a', {'en': 'Phoenicia', 'wikidata': 'Q41642'}),
    ]),
    'osrhoeniska-riket': ('Osrhoëniska riket', 'Osroene', [
        ('Kingdom of Osroene', 'osrhoeniska-riket', 'Osrhoëniska riket', '#6a9a7a', {'en': 'Osroene', 'wikidata': 'Q237234'}),
    ]),
    'staten-han': ('Staten Han', 'Han (Warring States)', [
        ('Han', 'staten-han', 'Staten Han', '#a0605a', {'en': 'Han (Warring States)', 'wikidata': 'Q1574130', 'years': (-500, -229)}),
    ]),
    'senare-liang': ('Senare Liang', 'Later Liang', [
        ('Later Liang', 'senare-liang', 'Senare Liang', '#8a8a5a', {'en': 'Later Liang', 'wikidata': 'Q2314869'}),
    ]),
    'staten-wey': ('Staten Wey', 'Wey (state)', [
        ('Wey', 'staten-wey', 'Staten Wey', '#5a7a6a', {'en': 'Wey (state)', 'wikidata': 'Q1147897'}),
    ]),
    # Antiken omgång 4 (#646): störst lucka före 500 enligt tools/tackning_riken.py. Namnen är Wikidatas svenska etiketter (Pallava,
    # Södra Yan, Xia, Södra Liang); Staten Zheng (etiketten "Zheng") har typordet som Staten Lu. Östra Kushan, Södra Xiongnu,
    # Tidiga Pandyariket, Tidiga Cholariket, Tidiga Cherariket, Jin (Korea) och Kungariket Bithynien saknar svensk etikett och är egna
    # avledningar (ordlistan 9.11). Östra Kushan och Södra Xiongnu har samma Wikidata-id som Kushan och Xiongnu (Cliopatria delar
    # rikena efter 237 och 50) och är egna grupper; de befintliga grupperna ändras inte. Cliopatrias id för Xia (Q7427) är Xixia och
    # för Southern Liang (Q1069868) Liangdynastin, så id:na här är Wikidatas poster för De sexton kungadömenas Xia (Q546282) och
    # Södra Liang (Q1330290). Early Cheras har Wikidatas post för hela Cheradynastin (Q877155), vilket står i noten. Väntar:
    # Western Kushans (238–259, samma Wikidata-post som Kushan och Östra Kushan och bara 22 år; en tredje grupp på samma post tas inte
    # utan beslut), Western Liang och Dongye (id:na är förgreningssidor), Gojoseon (väntar på DasKrokodils beslut) och Burgundians
    # (154–409; id:t Q13590051 är Wikidatas post för burgundernas kungarike 411–534, inte folket före riket, och Burgundian Kingdom
    # med samma id fortsätter till 660, långt efter 500). Tabal Kingdom (Q727710, 900–701 f.Kr.) togs bort efter geografens
    # granskning: Cliopatrias yta (34,5–38,1° Ö, 36,6–38,8° N) innehåller Adana och Tarsus men inte Kayseri, som engelska Wikipedia
    # ("Tabal (state)") anger som kärnan, och Wikidata anger bara början till årtusendet; kartan skulle visa namnet på fel plats.
    'ostra-kushan': ('Östra Kushan', 'Eastern Kushans', [
        ('Eastern Kushans', 'ostra-kushan', 'Östra Kushan', '#8a6ab0', {'en': 'Eastern Kushans', 'wikidata': 'Q25979'}),
    ]),
    'sodra-xiongnu': ('Södra Xiongnu', 'Southern Xiongnu', [
        ('Southern Xiongnu', 'sodra-xiongnu', 'Södra Xiongnu', '#9a7a4a', {'en': 'Southern Xiongnu', 'wikidata': 'Q188836'}),
    ]),
    'tidiga-pandyariket': ('Tidiga Pandyariket', 'Early Pandyan kingdom', [
        ('Early Pandyas', 'tidiga-pandyariket', 'Tidiga Pandyariket', '#b06a5a', {'en': 'Early Pandyan kingdom', 'wikidata': 'Q3532152'}),
    ]),
    'tidiga-cholariket': ('Tidiga Cholariket', 'Early Cholas', [
        ('Early Cholas', 'tidiga-cholariket', 'Tidiga Cholariket', '#5a8a6a', {'en': 'Early Cholas', 'wikidata': 'Q3532146'}),
    ]),
    'tidiga-cherariket': ('Tidiga Cherariket', 'Early Cheras', [
        ('Early Cheras', 'tidiga-cherariket', 'Tidiga Cherariket', '#a09a4a', {'en': 'Early Cheras', 'wikidata': 'Q877155'}),
    ]),
    'jin-korea': ('Jin (Korea)', 'Jin (Korean state)', [
        ('Korean Jin', 'jin-korea', 'Jin (Korea)', '#6a7ab0', {'en': 'Jin (Korean state)', 'wikidata': 'Q1155101'}),
    ]),
    'pallava': ('Pallava', 'Pallava dynasty', [
        ('Late Pallava Empire', 'pallava', 'Pallava', '#9a4a6a', {'en': 'Pallava dynasty', 'wikidata': 'Q466803'}),
    ]),
    'kungariket-bithynien': ('Kungariket Bithynien', 'Kingdom of Bithynia', [
        ('Kingdom of Bithynia', 'kungariket-bithynien', 'Kungariket Bithynien', '#4a7aa0', {'en': 'Kingdom of Bithynia', 'wikidata': 'Q3762571'}),
    ]),
    'staten-zheng': ('Staten Zheng', 'Zheng (state)', [
        ('Zheng', 'staten-zheng', 'Staten Zheng', '#a07a6a', {'en': 'Zheng (state)', 'wikidata': 'Q197598'}),
    ]),
    'sodra-yan': ('Södra Yan', 'Southern Yan', [
        ('Southern Yan', 'sodra-yan', 'Södra Yan', '#6a9aa0', {'en': 'Southern Yan', 'wikidata': 'Q1329439'}),
    ]),
    'xia-sexton-kungadomena': ('Xia', 'Xia', [
        ('Xia', 'xia-sexton-kungadomena', 'Xia', '#8a5a4a', {'en': 'Xia', 'wikidata': 'Q546282'}),
    ]),
    'sodra-liang': ('Södra Liang', 'Southern Liang', [
        ('Southern Liang', 'sodra-liang', 'Södra Liang', '#7a9a5a', {'en': 'Southern Liang', 'wikidata': 'Q1330290'}),
    ]),
    # Antiken omgång 7 (#646, 2026-12-05): de största kvarvarande luckorna 1500 f.Kr.–500 (otäckt yta × år, vart 5:e år) där
    # Wikidata-id:t är staten eller kungariket och huvudstaden ligger i eller nära Cliopatrias yta. Cliopatrias id för Thracian
    # Kingdom (Q104815700) är en förgreningssida, så id:t här är Wikidatas post för det sapaeiska kungariket (Q104834466, engelska
    # Wikipedia "Sapaean kingdom"); ytan har till stor del samma form som Odrysiska riket (till 338 f.Kr.), når inte Egeiska
    # havet och omfattar inte huvudstaden Bizye (cirka 64 km utanför), vilket står i rutan Om kartan. Svenska namn: Tarumanagara
    # och Kosala är Wikidatas svenska etiketter; Kungariket Sophene, Thrakiska kungariket, Rugiland, Staten Teng, Surasena och
    # Panchala saknar svensk etikett och artikel och är egna avledningar (ordlistan 9.18). Klippta med years till källornas år,
    # som Galliska imperiet: Kungariket Sophene till 94 f.Kr. (Wikidata; engelska Wikipedia cirka 95 f.Kr.; Cliopatria till
    # 88 f.Kr. och igen 63 f.Kr.–113, då Sophenes ställning enligt Wikipedia är omdebatterad), Thrakiska kungariket till
    # 57 f.Kr.–46 (Wikipedias kungalista börjar med Cotys I 57 f.Kr., och Claudius gjorde Thrakien till provins 46; Cliopatria
    # 87 f.Kr.–50) och Rugiland till 487 (Wikidata och Wikipedia; Cliopatria till 489). Sophenes label lägger namnet mitt i ytan
    # i alla perioder. Tarumanagara behåller Cliopatrias 367–673: Wikidata och Wikipedias faktaruta anger 669, men Wikipedias
    # text omkring 686, och 673 ligger mellan dem; ytan från 534 är större än Wikipedias västra Java (rutan Om kartan). Fälls eller väntar: Kingdom of Soissons (Q1247508; engelska Wikipedia: rikets
    # utbredning och längd omstridda, och Cliopatria ritar 476–479 Dalmatien som en del av riket), Zhongshan (rätt id Q197913, men
    # Cliopatrias yta ligger cirka 160 km från huvudstaden Lingshou), Cai (Q1025803; 124 km från Shangcai), Chen (Q1069690; 69 km
    # från Wanqiu), Cao (Cliopatrias id är Cao Cao; staten Q284964 ligger 41 km från Taoqiu), Zhu/Zou (Q227007; 41–63 km från
    # Zou) och Xu (Q2650109; Wikipedia: Xu erövrades 512 f.Kr. och låg i norra Jiangsu och Anhui, Cliopatria har en yta vid Tengzhou
    # till 285 f.Kr.), mahajanapadas med huvudstaden långt utanför ytan (Gandhara 110 km från Taxila, Vatsa 41 km från Kausambi,
    # Anga 40 km från Champapuri), Kuru (Wikidata 1200–900 f.Kr., Cliopatria 600–405 f.Kr.), Great Yuan/Dayuan (Cliopatrias id är
    # Yuandynastin; Q1179260 är både folk och land, utan årtal i Wikidata och Wikipedia), Neo-Hittite states (Q770281, flera stater
    # som en yta, som Grekiska stadsstater: kräver ett beslut), Philistia och Kingdom of Judah (inte prövade, nära den omdebatterade
    # frågan om Kingdom of Israel), Judea (region; Hasmoneiska dynastin och Herodianska kungadömet delar Cliopatrias poster),
    # Galatia, Paphlagonia, Cyrenaica och Kingdom of Gordyene (Wikidata: regioner), Kingdom of Alamannia (Wikidata: både område,
    # rike och hertigdöme 300–911), Teotihuacan (id:t är en arkeologisk plats) samt tidigare bortval (Adiabene, Palmyrene Empire,
    # Mahameghavahana, Âu Lạc, goterna, Gojoseon och Korea).
    'kungariket-sophene': ('Kungariket Sophene', 'Kingdom of Sophene', [
        ('Kingdom of Sophene', 'kungariket-sophene', 'Kungariket Sophene', '#8a6a5a', {'en': 'Kingdom of Sophene', 'wikidata': 'Q2626105',
                                                                                     'years': (-255, -93), 'label': (39.7, 39.0)}),
    ]),
    'thrakiska-kungariket': ('Thrakiska kungariket', 'Thracian kingdom', [
        ('Thracian Kingdom', 'thrakiska-kungariket', 'Thrakiska kungariket', '#9a5a7a', {'en': 'Thracian kingdom', 'wikidata': 'Q104834466',
                                                                                         'years': (-56, 46)}),
    ]),
    'tarumanagara': ('Tarumanagara', 'Tarumanagara', [
        ('Tarumanagara', 'tarumanagara', 'Tarumanagara', '#4a8a7a', {'en': 'Tarumanagara', 'wikidata': 'Q2247225'}),
    ]),
    'rugiland': ('Rugiland', 'Rugiland', [
        ('Rugiland', 'rugiland', 'Rugiland', '#6a7a9a', {'en': 'Rugiland', 'wikidata': 'Q872644', 'years': (455, 487)}),
    ]),
    'staten-teng': ('Staten Teng', 'Teng (state)', [
        ('Teng', 'staten-teng', 'Staten Teng', '#9a8a5a', {'en': 'Teng (state)', 'wikidata': 'Q1356151'}),
    ]),
    'kosala': ('Kosala', 'Kosala', [
        ('Janapada of Kosala', 'kosala', 'Kosala', '#7aa06a', {'en': 'Kosala', 'wikidata': 'Q756854'}),
    ]),
    'surasena': ('Surasena', 'Surasena', [
        ('Janapada of Surasena', 'surasena', 'Surasena', '#a0606a', {'en': 'Surasena', 'wikidata': 'Q1330149'}),
    ]),
    'panchala': ('Panchala', 'Panchala', [
        ('Janapada of Pañcāla', 'panchala', 'Panchala', '#5a7aa0', {'en': 'Panchala', 'wikidata': 'Q558603'}),
    ]),
    # Antiken omgång 5 (#646): de största luckorna före 500 räknade år för år (otäckt yta × år), eftersom provåren var 100:e år i
    # tools/tackning_riken.py hoppar över korta riken som Wang Mangs interregnum (Cliopatria 6–29) och Shu Han (224–262).
    # Cliopatrias Wikidata-id är staten eller dynastin för alla tolv (Special:EntityData 2026-12-04). Svenska namn är svenska
    # Wikipedias titlar (Tidigare Zhao; Wikidatas etikett är "Han Zhao") eller Wikidatas etiketter; Kanva och Indo-partiska riket
    # saknar svensk etikett och artikel och är egna avledningar (ordlistan 9.14). Tidigare Qin har Cliopatrias id Q1471995, som
    # gruppen qinriket inte använder (den har Q34756). Väntar: Later Zhao och Kingdom of Pergamon (nästa omgång), Haryanka dynasty
    # (bara engelsk etikett), Yaudheya Republic (Wikidata: konfederation, årtalen bara till århundradet), Thracian Kingdom (id:t är
    # en förgreningssida), Hunnic Empire (samma Wikidata-post som gruppen Hunnerna), Kingdom of the Suebi (till 585, medeltiden) och
    # Palmyrene Empire (Cliopatria 261–269, Wikidata 270–273: kartan skulle ligga helt utanför källans år).
    # Galliska imperiet klipps till 274 (Wikidata och engelska Wikipedia 260–274, Aurelianus besegrade Tetricus I 274; Cliopatria
    # har gränsen till 282). Övriga visar Cliopatrias år med öppen not, eftersom klippning ger hål mellan grannarna (historikerns granskning).
    'wang-mangs-interregnum': ('Wang Mangs interregnum', 'Xin dynasty', [
        ('Xin Dynasty', 'wang-mangs-interregnum', 'Wang Mangs interregnum', '#b0705a', {'en': 'Xin dynasty', 'wikidata': 'Q504769'}),
    ]),
    'shu-han': ('Shu Han', 'Shu Han', [
        ('Shu Han', 'shu-han', 'Shu Han', '#5a9a7a', {'en': 'Shu Han', 'wikidata': 'Q320925'}),
    ]),
    'tidigare-qin': ('Tidigare Qin', 'Former Qin', [
        ('Former Qin', 'tidigare-qin', 'Tidigare Qin', '#6a7ac0', {'en': 'Former Qin', 'wikidata': 'Q1471995'}),
    ]),
    'trettionde-dynastin': ('Egyptens trettionde dynasti', 'Thirtieth Dynasty of Egypt', [
        ('Thirtieth Dynasty of Egypt', 'trettionde-dynastin', 'Egyptens trettionde dynasti', '#3a90a0',
         {'en': 'Thirtieth Dynasty of Egypt', 'wikidata': 'Q386303'}),
    ]),
    'nandariket': ('Nandariket', 'Nanda Empire', [
        ('Nanda Empire', 'nandariket', 'Nandariket', '#a07a3a', {'en': 'Nanda Empire', 'wikidata': 'Q949268'}),
    ]),
    'kanva': ('Kanva', 'Kanva dynasty', [
        ('Kanva Dynasty', 'kanva', 'Kanva', '#7aa05a', {'en': 'Kanva dynasty', 'wikidata': 'Q784974'}),
    ]),
    'indo-partiska-riket': ('Indo-partiska riket', 'Indo-Parthian kingdom', [
        ('Indo-Parthians', 'indo-partiska-riket', 'Indo-partiska riket', '#8a8a3a', {'en': 'Indo-Parthian kingdom', 'wikidata': 'Q1255614'}),
    ]),
    'tidigare-yan': ('Tidigare Yan', 'Former Yan', [
        ('Former Yan', 'tidigare-yan', 'Tidigare Yan', '#5a8ab0', {'en': 'Former Yan', 'wikidata': 'Q1472004'}),
    ]),
    'tidigare-zhao': ('Tidigare Zhao', 'Han-Zhao', [
        ('Former Zhao', 'tidigare-zhao', 'Tidigare Zhao', '#a05a6a', {'en': 'Han-Zhao', 'wikidata': 'Q1574107'}),
    ]),
    'cheng-han': ('Cheng Han', 'Cheng Han', [
        ('Cheng Han', 'cheng-han', 'Cheng Han', '#9a6a9a', {'en': 'Cheng Han', 'wikidata': 'Q1069905'}),
    ]),
    'tidigare-liang': ('Tidigare Liang', 'Former Liang', [
        ('Former Liang', 'tidigare-liang', 'Tidigare Liang', '#6aa08a', {'en': 'Former Liang', 'wikidata': 'Q943392'}),
    ]),
    'galliska-imperiet': ('Galliska imperiet', 'Gallic Empire', [
        ('Gallic Empire', 'galliska-imperiet', 'Galliska imperiet', '#b05a4a', {'en': 'Gallic Empire', 'wikidata': 'Q273025', 'years': (261, 274)}),
    ]),
    # Antiken omgång 6 (#646): de största kvarvarande luckorna före 500 (otäckt yta × år, var 5:e år 600 f.Kr.–500). Cliopatrias
    # Wikidata-id är staten, kungariket eller dynastin för alla tio (Special:EntityData 2026-12-04). Svenska namn är Wikidatas svenska
    # etiketter (Senare Zhao, Lazica, Qataban, Norra Yan, Västra Yan, Kommagene, Kolchis); Kungariket Pergamon, Haryankadynastin och
    # Illyriska kungariket saknar svensk etikett och artikel och är egna avledningar (ordlistan 9.16). Klippta med years till källornas
    # slutår, som Galliska imperiet i omgång 5: Senare Zhao till 351, Kungariket Pergamon till 129 f.Kr. (engelska Wikipedia; Wikidata
    # 133 f.Kr.), Norra Yan till 436 och Kommagene till 72. Haryankadynastin behåller Cliopatrias år (till 405 f.Kr., källorna 413 f.Kr.):
    # Wikipedia nämner en senare kronologi, och en klippning lämnar Magadha tomt fram till Shaishunaga-dynastin (från 404 f.Kr.). Qataban
    # behåller Cliopatrias 154–183, som bara faktarutan i engelska Wikipedia stöder (slutet av första eller andra århundradet; texten
    # säger slutet av första, Wikidata 150). Lazica: Cliopatrias Kingdom of Lazica 638–777 (samma Q136884) är en egen post och tas
    # inte med här; medeltiden kan tas i #645. Kingdom of the Suebi tas i #645 omgång 6 och är inte med här. Väntar eller fälls: Kingdom of Adiabene (Q149747; Cliopatrias yta, 41,2–42,8° Ö, ligger väster
    # om huvudstaden Arbela/Erbil, som är cirka 130 km utanför; kartan skulle visa namnet på fel plats, som Tabal i omgång 4), Âu Lạc (engelska
    # Wikipedia: "a supposed polity", årtalen omstridda), Kingdom of Sophene (Cliopatria ritar riket också 63 f.Kr.–113 e.Kr.; källorna:
    # erövrat cirka 95 f.Kr., läget efter 66 f.Kr. omdebatterat), Mahameghavahana Dynasty (Cliopatria 170–165 f.Kr. med 1,66 miljoner
    # km², långt mer än Kalinga och Kosala som Wikipedia nämner), Kalinga (id:t är en förgreningssida), Galatia, Kingdom of Gordyene,
    # Cyrenaica, Judea och Paphlagonia (Wikidata beskriver dem som regioner eller en provins), Achaean League (ett förbund, som Yaudheya), Zhongshan
    # (id:t är en stad i Guangdong), Kingdom of Israel (den enade monarkin, enligt Wikipedia omdebatterad), Baekje, Silla, Mahan, Jinhan
    # och Byeonhan (Korea, nära Gojoseon-frågan och medeltiden) samt Palmyrene Empire (som i omgång 5).
    'senare-zhao': ('Senare Zhao', 'Later Zhao', [
        ('Later Zhao', 'senare-zhao', 'Senare Zhao', '#9a6a4a', {'en': 'Later Zhao', 'wikidata': 'Q2314907', 'years': (337, 351)}),
    ]),
    'kungariket-pergamon': ('Kungariket Pergamon', 'Kingdom of Pergamon', [
        ('Kingdom of Pergamon', 'kungariket-pergamon', 'Kungariket Pergamon', '#5a8aa0', {'en': 'Kingdom of Pergamon', 'wikidata': 'Q2022162',
                                                                                           'years': (-278, -128)}),
    ]),
    'haryankadynastin': ('Haryankadynastin', 'Haryanka dynasty', [
        ('Magadha - Haryanka dynasty', 'haryankadynastin', 'Haryankadynastin', '#a08a4a', {'en': 'Haryanka dynasty', 'wikidata': 'Q12459974'}),
    ]),
    'lazica': ('Lazica', 'Lazica', [
        ('Lazica', 'lazica', 'Lazica', '#6a9a6a', {'en': 'Lazica', 'wikidata': 'Q136884'}),
    ]),
    'qataban': ('Qataban', 'Qataban', [
        ('Qataban', 'qataban', 'Qataban', '#b07a6a', {'en': 'Qataban', 'wikidata': 'Q748595'}),
    ]),
    'norra-yan': ('Norra Yan', 'Northern Yan', [
        ('Northern Yan', 'norra-yan', 'Norra Yan', '#7a7ab0', {'en': 'Northern Yan', 'wikidata': 'Q2006864', 'years': (410, 436)}),
    ]),
    'vastra-yan': ('Västra Yan', 'Western Yan', [
        ('Western Yan', 'vastra-yan', 'Västra Yan', '#a06a8a', {'en': 'Western Yan', 'wikidata': 'Q1149230'}),
    ]),
    'kommagene': ('Kommagene', 'Commagene', [
        ('Kingdom of Commagene', 'kommagene', 'Kommagene', '#6a6aa0', {'en': 'Commagene', 'wikidata': 'Q332137', 'years': (-62, 72)}),
    ]),
    'kolchis': ('Kolchis', 'Colchis', [
        ('Colchis', 'kolchis', 'Kolchis', '#4a9a8a', {'en': 'Colchis', 'wikidata': 'Q183150'}),
    ]),
    'illyriska-kungariket': ('Illyriska kungariket', 'Illyrian kingdom', [
        ('Illyrian Kingdom', 'illyriska-kungariket', 'Illyriska kungariket', '#8a5a7a', {'en': 'Illyrian kingdom', 'wikidata': 'Q16084290'}),
    ]),
    # Omgång 15 (#1331): de svagaste nivåerna 3400–1600 f.Kr. (Sumer, Induskulturen, Hyksos, Egyptens mellanperiod, Sjölandsdynastin).
    # Cliopatrias Wikidata-id för Sumerian City-States (Q2345840) är en historieartikel, så id:t är Wikipedias post för Sumer.
    'sumer': ('Sumer', 'Sumer', [
        ('Sumerian City-States', 'sumer', 'Sumer', '#c0a050', {'en': 'Sumer', 'wikidata': 'Q35355'}),
    ]),
    'induskulturen': ('Induskulturen', 'Indus Valley Civilisation', [
        ('Indus Valley Civilization', 'induskulturen', 'Induskulturen', '#c08a5a', {'en': 'Indus Valley Civilisation', 'wikidata': 'Q42534'}),
    ]),
    'hyksos': ('Hyksos', 'Hyksos', [
        ('Hyksos', 'hyksos', 'Hyksos', '#9a7a5a', {'en': 'Hyksos', 'wikidata': 'Q192319'}),
    ]),
    'femtonde-dynastin': ('Egyptens femtonde dynasti', 'Fifteenth Dynasty of Egypt', [
        ('Fifteenth Dynasty of Egypt', 'femtonde-dynastin', 'Egyptens femtonde dynasti', '#a08a4a', {'en': 'Fifteenth Dynasty of Egypt', 'wikidata': 'Q728479'}),
    ]),
    'sextonde-dynastin': ('Egyptens sextonde dynasti', 'Sixteenth Dynasty of Egypt', [
        ('Sixteenth Dynasty of Egypt', 'sextonde-dynastin', 'Egyptens sextonde dynasti', '#4a9a8a', {'en': 'Sixteenth Dynasty of Egypt', 'wikidata': 'Q737695'}),
    ]),
    'sjuttonde-dynastin': ('Egyptens sjuttonde dynasti', 'Seventeenth Dynasty of Egypt', [
        ('Seventeenth Dynasty of Egypt', 'sjuttonde-dynastin', 'Egyptens sjuttonde dynasti', '#5a8a9a', {'en': 'Seventeenth Dynasty of Egypt', 'wikidata': 'Q642301'}),
    ]),
    'sjolandsdynastin': ('Sjölandsdynastin', 'First Sealand dynasty', [
        ('First Sealand Dynasty', 'sjolandsdynastin', 'Sjölandsdynastin', '#7a8a6a', {'en': 'First Sealand dynasty', 'wikidata': 'Q7440601'}),
    ]),
    # Omgång 14 (#1331): svaga årtal 800, 700 och 400 f.Kr. (kinesiska staterna, Magadha, Egypten, Thrakien). Cliopatrias Wikidata-id för
    # Jin, Wu, Qi, Yue, Wei och Zhao pekar på senare stater med samma namn (till exempel Cao Wei), så id:na här är Wikipedias poster för de gamla staterna.
    'shaishunaga-dynastin': ('Shaishunaga-dynastin', 'Shaishunaga dynasty', [
        ('Magadha - Shaishunaga dynasty', 'shaishunaga-dynastin', 'Shaishunaga-dynastin', '#8a9a5a', {'en': 'Shaishunaga dynasty', 'wikidata': 'Q972165'}),
    ]),
    'staten-jin': ('Staten Jin', 'Jin (state)', [
        ('Jin', 'staten-jin', 'Staten Jin', '#b0705a', {'en': 'Jin (state)', 'wikidata': 'Q912043'}),
    ]),
    'staten-wu': ('Staten Wu', 'Wu (state)', [
        ('Wu', 'staten-wu', 'Staten Wu', '#5a8aa0', {'en': 'Wu (state)', 'wikidata': 'Q912068'}),
    ]),
    'staten-qi': ('Staten Qi', 'Qi (state)', [
        ('Qi', 'staten-qi', 'Staten Qi', '#a09a5a', {'en': 'Qi (state)', 'wikidata': 'Q837855'}),
    ]),
    'staten-yue': ('Staten Yue', 'Yue (state)', [
        ('Yue', 'staten-yue', 'Staten Yue', '#5aa08a', {'en': 'Yue (state)', 'wikidata': 'Q1137403'}),
    ]),
    'staten-wei': ('Staten Wei', 'Wei (state)', [
        ('Wei', 'staten-wei', 'Staten Wei', '#9a6a9a', {'en': 'Wei (state)', 'wikidata': 'Q912052'}),
    ]),
    'staten-zhao': ('Staten Zhao', 'Zhao (state)', [
        ('Zhao', 'staten-zhao', 'Staten Zhao', '#a0805a', {'en': 'Zhao (state)', 'wikidata': 'Q197430'}),
    ]),
    'tjugoandra-dynastin': ('Egyptens tjugoandra dynasti', 'Twenty-second Dynasty of Egypt', [
        ('Twenty-second Dynasty of Egypt', 'tjugoandra-dynastin', 'Egyptens tjugoandra dynasti', '#3a9aa0', {'en': 'Twenty-second Dynasty of Egypt', 'wikidata': 'Q737629'}),
    ]),
    'odrysiska-riket': ('Odrysiska riket', 'Odrysian Kingdom', [
        ('Odrysian Kingdom', 'odrysiska-riket', 'Odrysiska riket', '#8a5a5a', {'en': 'Odrysian Kingdom', 'wikidata': 'Q870517'}),
    ]),
    # Omgång 16 (#1331): de sista luckorna 3000–2100 f.Kr. (tidig dynastisk tid, Akkad, Nedre och Övre Egypten). Nedre och Övre Egypten
    # är regioner i Wikidata (inte stater) och märks som områden för hand.
    'tidig-dynastisk-tid': ('Tidig dynastisk tid', 'Early Dynastic Period of Egypt', [
        ('Early Dynastic Period of Egypt', 'tidig-dynastisk-tid', 'Tidig dynastisk tid', '#b0a060', {'en': 'Early Dynastic Period of Egypt', 'wikidata': 'Q187979'}),
    ]),
    'akkadiska-riket': ('Akkadiska riket', 'Akkadian Empire', [
        ('Akkadian Empire', 'akkadiska-riket', 'Akkadiska riket', '#a06a6a', {'en': 'Akkadian Empire', 'wikidata': 'Q4461035'}),
    ]),
    'nedre-egypten': ('Nedre Egypten', 'Lower Egypt', [
        ('Lower Egypt', 'nedre-egypten', 'Nedre Egypten', '#6aa0a0', {'en': 'Lower Egypt', 'wikidata': 'Q463871'}),
    ]),
    'ovre-egypten': ('Övre Egypten', 'Upper Egypt', [
        ('Upper Egypt', 'ovre-egypten', 'Övre Egypten', '#a0a06a', {'en': 'Upper Egypt', 'wikidata': 'Q203751'}),
    ]),
    'wattasiddynastin': ('Wattasiddynastin', 'Wattasid dynasty', [
        ('Wattasid dynasty', 'wattasiddynastin', 'Wattasiddynastin', '#9a8a4a', {'en': 'Wattasid dynasty', 'wikidata': 'Q970799'}),
    ]),
    # Omgång 6 (#1331, 2026-12-04): Sydostasien, Indien och Vietnam efter mätningen 2026-12-04. Årtalen är Cliopatrias och
    # jämförda med Wikidata och Wikipedias infoboxar; Palembang (Wikipedia 1659–1823), Talpur och Tây Sơn begränsas med years (Talpur till 1839: Cliopatrias polygoner 1840–1845
    # ligger i Karakoram–Kashmir, inte i Sindh). Vientiane, Luang Prabang och Champasak väntar: Cliopatrias Wikidata-id pekar på städerna.
    'sultanatet-palembang': ('Sultanatet Palembang', 'Palembang Sultanate', [
        ('Sultanate of Palembang', 'sultanatet-palembang', 'Sultanatet Palembang', '#7a8aa0', {'en': 'Palembang Sultanate', 'years': (1659, 1821)}),
    ]),
    'sultanatet-sulu': ('Sultanatet Sulu', 'Sultanate of Sulu', [
        ('Sultanate of Sulu', 'sultanatet-sulu', 'Sultanatet Sulu', '#6a8a5a', {'en': 'Sultanate of Sulu'}),
    ]),
    'sultanatet-banjar': ('Sultanatet Banjar', 'Sultanate of Banjar', [
        ('Sultanate of Banjar', 'sultanatet-banjar', 'Sultanatet Banjar', '#9a6a7a', {'en': 'Sultanate of Banjar'}),
    ]),
    'nguyendynastin': ('Nguyendynastin', 'Nguyen dynasty', [
        ('Nguyễn dynasty', 'nguyendynastin', 'Nguyendynastin', '#b08a4a', {'en': 'Nguyen dynasty'}),
    ]),
    'tay-son-dynastin': ('Tây Sơn-dynastin', 'Tây Sơn dynasty', [
        ('Tây Sơn dynasty', 'tay-son-dynastin', 'Tây Sơn-dynastin', '#a07a9a', {'en': 'Tây Sơn dynasty', 'years': (1778, 1802)}),
    ]),
    'bengalens-nawaber': ('Bengalens nawaber', 'Nawabs of Bengal', [
        ('Nawabs of Bengal', 'bengalens-nawaber', 'Bengalens nawaber', '#8a9a4a', {'en': 'Nawabs of Bengal'}),
    ]),
    'talpurdynastin': ('Talpurdynastin', 'Talpur dynasty', [
        ('Talpur Dynasty', 'talpurdynastin', 'Talpurdynastin', '#5a7a9a', {'en': 'Talpur dynasty', 'years': (1820, 1839)}),
    ]),
    # Engelska namnet med typografisk apostrof, som i datan (#2903); Cliopatrias namn har rak apostrof
    'ukrainska-folkrepubliken': ('Ukrainska folkrepubliken', 'Ukrainian People’s Republic', [
        ("Ukrainian People's Republic", 'ukrainska-folkrepubliken', 'Ukrainska folkrepubliken', '#d4b43a', {'en': 'Ukrainian People’s Republic', 'wikidata': 'Q1508143'}),
    ]),
    'forsta-republiken-armenien': ('Första republiken Armenien', 'First Republic of Armenia', [
        ('Armenia', 'forsta-republiken-armenien', 'Första republiken Armenien', '#c8704e', {'en': 'First Republic of Armenia', 'wikidata': 'Q399'}),
    ]),
    'azerbajdzjanska-demokratiska-republiken': ('Azerbajdzjanska demokratiska republiken', 'Azerbaijan Democratic Republic', [
        ('Azerbaijan Democratic Republic', 'azerbajdzjanska-demokratiska-republiken', 'Azerbajdzjanska demokratiska republiken', '#3aa4b8', {'en': 'Azerbaijan Democratic Republic', 'wikidata': 'Q227'}),
    ]),
    'ryssland-1917-1921': ('Ryssland 1917–1921', 'Russia 1917–1921', [
        ('Russian Republic', 'ryska-republiken', 'Ryska republiken', '#b04a4a', {'en': 'Russian Republic', 'wikidata': 'Q139319'}),
        ('Republics of the Soviet Union', 'sovjetryssland', 'Sovjetryssland (RSFSR)', '#c0302a', {'en': 'Russian Soviet Federative Socialist Republic'}),
    ]),
    'egypten-muhammad-ali': ('Egypten under ätten Muhammed Ali', 'Egypt under the Muhammad Ali dynasty', [
        ('Muhammad Ali dynasty', 'egypten-muhammad-ali', 'Egypten under ätten Muhammed Ali', '#c9a23a',
         {'en': 'Egypt under the Muhammad Ali dynasty', 'wikidata': 'Q142913'}),
        ('Khedivate of Egypt', 'khedivatet-egypten', 'Khedivatet Egypten', '#c9a23a', {'en': 'Khedivate of Egypt'}),
    ]),
    'sokotokalifatet': ('Sokotokalifatet', 'Sokoto Caliphate', [
        ('Sokoto Caliphate', 'sokotokalifatet', 'Sokotokalifatet', '#5a8a4a', {'en': 'Sokoto Caliphate'}),
    ]),
    'kungariket-madagaskar': ('Kungariket Madagaskar', 'Merina Kingdom', [
        ('Merina Kingdom', 'kungariket-madagaskar', 'Kungariket Madagaskar', '#a04a6a', {'en': 'Merina Kingdom'}),
    ]),
    'wadai': ('Wadai', 'Ouaddai Empire', [
        ('Wadai Empire', 'wadai', 'Wadai', '#b08a4a', {'en': 'Ouaddai Empire'}),
    ]),
    'sultanatet-darfur': ('Sultanatet Darfur', 'Sultanate of Darfur', [
        ('Sultanate of Darfur', 'sultanatet-darfur', 'Sultanatet Darfur', '#8a5a3a', {'en': 'Sultanate of Darfur'}),
    ]),
    # Inre Asien och Arabien, andra omgången (#1331, 2026-11-20). Svenska och engelska namn är Wikidatas etiketter (SPARQL
    # 2026-11-20), utom de saudiska staterna, som saknar svensk etikett och har svenska Wikipedias namn i artikeln
    # Saudiarabiens historia ("Det första saudiska riket (1744–1818)", "Det andra saudiska riket (1824–1891)", "det
    # tredje saudiska riket" från 1902), och Emiratet Buchara, där Wikidatas svenska etikett "emiratet Bukhara" har fått
    # samma stavning som khanatet (Q577668, "Buchara"). Cliopatrias Emirate of Nejd (Q146862, Wikidatas andra saudiska stat
    # 1818–1891) gäller två stater: 1824–1891 det andra saudiska riket, 1905–1925 det tredje (Q2011891, från 1902; 1895–1904
    # är bara 53 km² och visas inte). Efter 1925 fortsätter det tredje som Kungariket Hijaz och Najd ('hijaz-och-najd').
    # Jabal Shammar visas från 1866 (Wikipedia och Wikidata 1836–1921): Cliopatrias 1825–1827 ligger före emiratet, och
    # 1842–1845 täcker Cliopatrias gräns cirka 99 procent av Det andra saudiska riket (geografens granskning i PR #2030),
    # så 1840–1845 visas inte; 1846–1865 saknar Cliopatria emiratet.
    # Astrachankhanatet visas bara 1468–1555: Wikipedia och Wikidata anger 1466–1556, och Cliopatrias poster 1642–1768 ligger
    # vid Don, inte vid Astrachan. Cliopatrias Small Horde (1564–1737, Nogajhordens id) är den mindre nogajhorden, en annan
    # stat, och väntar; Khoshut Khanate (1582–1695) väntar, eftersom Cliopatrias gräns ligger kring 95° Ö 41° N medan Wikidata
    # och Wikipedia beskriver ett tibetanskt khanat 1642–1717; Tümed (Q3402317) är en folkgrupp och byggs inte.
    'forsta-saudiska-riket': ('Det första saudiska riket', 'First Saudi State', [
        ('Emirate of Diriyah', 'forsta-saudiska-riket', 'Det första saudiska riket', '#7a8a3a', {'en': 'First Saudi State'}),
    ]),
    'andra-saudiska-riket': ('Det andra saudiska riket', 'Second Saudi State', [
        ('Emirate of Nejd', 'andra-saudiska-riket', 'Det andra saudiska riket', '#8a9a4a',
         {'en': 'Second Saudi State', 'years': (1824, 1891)}),
    ]),
    'tredje-saudiska-riket': ('Det tredje saudiska riket', 'Third Saudi State', [
        ('Emirate of Nejd', 'tredje-saudiska-riket', 'Det tredje saudiska riket', '#9aaa5a',
         {'en': 'Third Saudi State', 'wikidata': 'Q2011891', 'years': (1905, 1925)}),
    ]),
    'jabal-shammar': ('Jabal Shammar', 'Emirate of Jabal Shammar', [
        ('Emirate of Jabal Shammar', 'jabal-shammar', 'Jabal Shammar', '#a06a3a', {'en': 'Emirate of Jabal Shammar', 'years': (1866, 1921)}),
    ]),
    'kungariket-hijaz': ('Kungariket Hijaz', 'Kingdom of Hejaz', [
        ('Kingdom of Hejaz', 'kungariket-hijaz', 'Kungariket Hijaz', '#5a8a7a', {'en': 'Kingdom of Hejaz'}),
    ]),
    'buchara': ('Buchara', 'Khanate of Bukhara', [
        ('Khanate of Bukhara', 'buchara', 'Buchara', '#8a5a8a', {'en': 'Khanate of Bukhara'}),
        ('Emirate of Bukhara', 'emiratet-buchara', 'Emiratet Buchara', '#8a5a8a', {'en': 'Emirate of Bukhara'}),
    ]),
    'khanatet-khiva': ('Khanatet Khiva', 'Khanate of Khiva', [
        ('Khanate of Khiva', 'khanatet-khiva', 'Khanatet Khiva', '#4a7a9a', {'en': 'Khanate of Khiva'}),
    ]),
    'khanatet-kokand': ('Khanatet Kokand', 'Khanate of Kokand', [
        ('Khanate of Kokand', 'khanatet-kokand', 'Khanatet Kokand', '#9a6a5a', {'en': 'Khanate of Kokand'}),
    ]),
    'kalmuckkhanatet': ('Kalmuckkhanatet', 'Kalmyk Khanate', [
        ('Kalmyk Khanate', 'kalmuckkhanatet', 'Kalmuckkhanatet', '#6a7ab0', {'en': 'Kalmyk Khanate'}),
    ]),
    'kazankhanatet': ('Kazankhanatet', 'Khanate of Kazan', [
        ('Khanate of Kazan', 'kazankhanatet', 'Kazankhanatet', '#5a9a5a', {'en': 'Khanate of Kazan'}),
    ]),
    'astrachankhanatet': ('Astrachankhanatet', 'Astrakhan Khanate', [
        ('Astrakhan Khanate', 'astrachankhanatet', 'Astrachankhanatet', '#4a9aa0', {'en': 'Astrakhan Khanate', 'years': (1468, 1555)}),
    ]),
    'nogajhorden': ('Nogajhorden', 'Nogai Horde', [
        ('Nogai Horde', 'nogajhorden', 'Nogajhorden', '#a08a5a', {'en': 'Nogai Horde'}),
    ]),
    # Små stater ur Natural Earth (#722, Rikards beslut 2026-11-07): Cliopatria saknar dem i nutid eller har fel gräns
    # (Saint Kitts ligger på Saint Croix, Mikronesien är bara Pohnpei). Gränsen är dagens land i Natural Earth
    # (tools/ne-omstridda-omraden.geojson, tools/ne_omstridda.py), från självständigheten enligt Wikidata och Wikipedia
    # (docs/datamodell.md), och landet visas som en punkt med namn (point) på huvudstaden enligt Wikidata (label)
    # Andorra och Monaco (#719, Rikards beslut 2026-11-07): som de små staterna, en punkt på huvudstaden, men med
    # Cliopatrias årtal. Gränsen är dagens land i Natural Earth; grannarnas förenklade gränser täcker annars Andorra.
    # Monaco har Cliopatrias gräns till och med 1847 (164 km²) och Natural Earths från 1848, eftersom Cliopatrias
    # gräns från 1848 ligger väster om Monaco (7,15–7,23° öst; Natural Earth 7,37–7,44° öst)
    'andorra': ('Andorra', 'Andorra', [
        ('Principality of Andorra', 'andorra', 'Andorra', '#c0603a', {'en': 'Andorra', 'ne': 'andorra', 'point': True,
                                                                     'label': (1.522, 42.507)}),
    ]),
    'monaco': ('Monaco', 'Monaco', [
        (['Principality of Monaco', 'Kingdom of Monaco'], 'monaco', 'Monaco', '#c04a5a',
         {'en': 'Monaco', 'wikidata': 'Q235', 'ne': 'monaco', 'ne_from': 1848, 'point': True, 'label': (7.42, 43.731)}),
    ]),
    'saint-kitts-och-nevis': ('Saint Kitts och Nevis', 'Saint Kitts and Nevis', [
        (None, 'saint-kitts-och-nevis', 'Saint Kitts och Nevis', '#c05a4a', {'en': 'Saint Kitts and Nevis', 'wikidata': 'Q763', 'years': (1983, 2024), 'ne': 'saint-kitts-och-nevis', 'point': True,
                  'label': (-62.734, 17.298)}),
    ]),
    'mikronesiska-federationen': ('Mikronesiska federationen', 'Federated States of Micronesia', [
        (None, 'mikronesiska-federationen', 'Mikronesiska federationen', '#4a8ab0', {'en': 'Federated States of Micronesia', 'wikidata': 'Q702', 'years': (1986, 2024), 'ne': 'mikronesiska-federationen', 'point': True,
                  'label': (158.185, 6.918)}),
    ]),
    'kiribati': ('Kiribati', 'Kiribati', [
        (None, 'kiribati', 'Kiribati', '#c0904a', {'en': 'Kiribati', 'wikidata': 'Q710', 'years': (1979, 2024), 'ne': 'kiribati', 'point': True,
                  'label': (172.967, 1.333)}),
    ]),
    'komorerna': ('Komorerna', 'Comoros', [
        (None, 'komorerna', 'Komorerna', '#4a9a6a', {'en': 'Comoros', 'wikidata': 'Q970', 'years': (1975, 2024), 'ne': 'komorerna', 'point': True,
                  'label': (43.254, -11.704)}),
    ]),
    'liechtenstein': ('Liechtenstein', 'Liechtenstein', [
        (None, 'liechtenstein', 'Liechtenstein', '#4a6ab0', {'en': 'Liechtenstein', 'wikidata': 'Q347', 'years': (1806, 2024), 'ne': 'liechtenstein', 'point': True,
                  'label': (9.522, 47.141)}),
    ]),
    'maldiverna': ('Maldiverna', 'Maldives', [
        (None, 'maldiverna', 'Maldiverna', '#c04a5a', {'en': 'Maldives', 'wikidata': 'Q826', 'years': (1965, 2024), 'ne': 'maldiverna', 'point': True,
                  'label': (73.508, 4.175)}),
    ]),
    'marshalloarna': ('Marshallöarna', 'Marshall Islands', [
        (None, 'marshalloarna', 'Marshallöarna', '#3a7ac0', {'en': 'Marshall Islands', 'wikidata': 'Q709', 'years': (1986, 2024), 'ne': 'marshalloarna', 'point': True,
                  'label': (171.38, 7.092)}),
    ]),
    'nauru': ('Nauru', 'Nauru', [
        (None, 'nauru', 'Nauru', '#3a5a9a', {'en': 'Nauru', 'wikidata': 'Q697', 'years': (1968, 2024), 'ne': 'nauru', 'point': True,
                  'label': (166.921, -0.548)}),
    ]),
    'samoa': ('Samoa', 'Samoa', [
        (None, 'samoa', 'Samoa', '#b04a4a', {'en': 'Samoa', 'wikidata': 'Q683', 'years': (1962, 2024), 'ne': 'samoa', 'point': True,
                  'label': (-171.833, -13.833)}),
    ]),
    'san-marino': ('San Marino', 'San Marino', [
        (None, 'san-marino', 'San Marino', '#5a9ac0', {'en': 'San Marino', 'wikidata': 'Q238', 'years': (1291, 2024), 'ne': 'san-marino', 'point': True,
                  'label': (12.448, 43.932)}),
    ]),
    'tonga': ('Tonga', 'Tonga', [
        (None, 'tonga', 'Tonga', '#c04a4a', {'en': 'Tonga', 'wikidata': 'Q678', 'years': (1970, 2024), 'ne': 'tonga', 'point': True,
                  'label': (-175.202, -21.134)}),
    ]),
    'tuvalu': ('Tuvalu', 'Tuvalu', [
        (None, 'tuvalu', 'Tuvalu', '#4aa0b0', {'en': 'Tuvalu', 'wikidata': 'Q672', 'years': (1978, 2024), 'ne': 'tuvalu', 'point': True,
                  'label': (179.117, -8.505)}),
    ]),
    # Medeltidens luckor, steg 3 omgång 1 (#645, 2026-12-04): de största luckorna 500–1500 med provår vart 25:e år (tackning_riken.py
    # provar vart 100:e år och missar korta riken som Gökturkiska khaganatet 555–586). Cliopatrias Wikidata-id är staten för alla tio
    # (Special:EntityData 2026-12-04). Svenska namn är Wikidatas svenska etiketter (Shogunatet Kamakura med versal); Zengid dynasty och
    # Paramara dynasty saknar svensk etikett och svensk artikel (sitelinks), så namnet är det engelska med typordet översatt, som
    # Khaldjidynastin. Väntar: Liang Dynasty (Cliopatrias id Q783489 är Senare Liang 907–923), Eastern Ganga, Sena och Bengalsultanatet
    # (saknar svensk etikett och etikett eller årtal på något språk), White Horde och Blue Horde (överlappar Gyllene horden i regionen
    # ryssland-sibirien) och Kashmir och Chauhan (Cliopatrias id är regionen och klanen). Kungariket Georgien stannar vid 1462: Wikidata
    # anger 1008–1466, och Cliopatrias perioder med samma namn 1468–1578 och 1706–1802 ligger efter Wikidatas slutår. Sukhothai stannar
    # vid 1449: Cliopatrias sista period, 1453–1458, är cirka 220 km² (Wikidata anger 1238–1438).
    'gokturkiska-khaganatet': ('Gökturkiska khaganatet', 'First Turkic Khaganate', [
        ('Göktürk Khaganate', 'gokturkiska-khaganatet', 'Gökturkiska khaganatet', '#5a8a9a', {'en': 'First Turkic Khaganate', 'wikidata': 'Q15146034'}),
    ]),
    'koryo': ('Koryo', 'Goryeo', [
        ('Goryeo', 'koryo', 'Koryo', '#4a9a7a', {'en': 'Goryeo', 'wikidata': 'Q28208'}),
    ]),
    'kungariket-georgien': ('Kungariket Georgien', 'Kingdom of Georgia', [
        ('Kingdom of Georgia', 'kungariket-georgien', 'Kungariket Georgien', '#a05a6a', {'en': 'Kingdom of Georgia', 'wikidata': 'Q154667', 'years': (1010, 1462)}),
    ]),
    'saffariderna': ('Saffariderna', 'Saffarid dynasty', [
        ('Saffarid Dynasty', 'saffariderna', 'Saffariderna', '#b0804a', {'en': 'Saffarid dynasty', 'wikidata': 'Q45310'}),
    ]),
    'bahmanisultanatet': ('Bahmanisultanatet', 'Bahmani Sultanate', [
        ('Bahmani Sultanate', 'bahmanisultanatet', 'Bahmanisultanatet', '#6a9a4a', {'en': 'Bahmani Sultanate', 'wikidata': 'Q374521'}),
    ]),
    'sukhothai': ('Sukhothai', 'Sukhothai Kingdom', [
        ('Sukhothai Kingdom', 'sukhothai', 'Sukhothai', '#c09a4a', {'en': 'Sukhothai Kingdom', 'wikidata': 'Q863279', 'years': (1241, 1449)}),
    ]),
    'shogunatet-kamakura': ('Shogunatet Kamakura', 'Kamakura shogunate', [
        ('Kamakura Shogunate', 'shogunatet-kamakura', 'Shogunatet Kamakura', '#9a5a7a', {'en': 'Kamakura shogunate', 'wikidata': 'Q736839'}),
    ]),
    'volgabulgariska-riket': ('Volgabulgariska riket', 'Volga Bulgaria', [
        ('Volga Bulgaria', 'volgabulgariska-riket', 'Volgabulgariska riket', '#7a8a4a', {'en': 'Volga Bulgaria', 'wikidata': 'Q185488'}),
    ]),
    'zengiddynastin': ('Zengiddynastin', 'Zengid dynasty', [
        ('Zengid dynasty', 'zengiddynastin', 'Zengiddynastin', '#8a6a4a', {'en': 'Zengid dynasty', 'wikidata': 'Q189545'}),
    ]),
    'paramaradynastin': ('Paramaradynastin', 'Paramara dynasty', [
        ('Paramara Dynasty', 'paramaradynastin', 'Paramaradynastin', '#5a7aa0', {'en': 'Paramara dynasty', 'wikidata': 'Q7135130'}),
    ]),
    # Medeltidens luckor, steg 3 omgång 2 (#645, 2026-12-04): de största luckorna 500–1500 med provår vart 25:e år, som i omgång 1.
    # Wikidata-id ur Special:EntityData 2026-12-04. Cliopatrias id för Liang Dynasty (Q783489) är Senare Liang 907–923; rätt är
    # Q1069868 (Liangdynastin, Södra dynastierna), funnen via engelska Wikipedias titel "Liang dynasty" som Cliopatria anger.
    # Hamdanid Emirates fortsätter i Cliopatria till 1259, men Wikidata anger 890–1004 för dynastin; delen stannar vid 1004 (perioderna
    # efter 1027, upp till 1,1 miljoner km², överlappar bland annat Seldjukiska riket 1075–1125). Svenska namn: Liangdynastin,
    # Chenla, Sundariket och Kakatiya-dynastin är Wikidatas svenska etiketter; övriga saknar svensk etikett och svensk artikel
    # (sitelinks), så namnet är det engelska med typordet översatt, som Khaldjidynastin (#1702). Väntar: Kashmir (Cliopatrias id
    # Q43100 är regionen, och Cliopatria ritar samtidigt Karkota Dynasty och Lohara Dynasty över samma område), Chauhan Dynasty
    # (Q1068371 är klanen; vilket kungarike posten avser går inte att avgöra ur Cliopatria), White Horde och Blue Horde (överlappar
    # Gyllene horden i regionen ryssland-sibirien), (Five Dynasties and Ten Kingdoms) och Scandinavian minor kingdoms (en period och
    # en samlingspost, inte stater). Chenla tas som delen, inte sammanslagningen (Chenla), som har samma gränser. Eastern Ganga, Sena och
    # Bengalsultanatet, som väntade i omgång 1, är med: namn som saknar etikett är egna översättningar (docs/ordlista-oversattning.md 9.8),
    # och att Wikidata inte anger några år för Sena dynasty står öppet i rutan Om kartan.
    'liangdynastin': ('Liangdynastin', 'Liang dynasty', [
        ('Liang Dynasty', 'liangdynastin', 'Liangdynastin', '#6a9a8a', {'en': 'Liang dynasty', 'wikidata': 'Q1069868'}),
    ]),
    'hamdaniddynastin': ('Hamdaniddynastin', 'Hamdanid dynasty', [
        ('Hamdanid Emirates', 'hamdaniddynastin', 'Hamdaniddynastin', '#9a7a5a', {'en': 'Hamdanid dynasty', 'wikidata': 'Q837187', 'years': (936, 1004)}),
    ]),
    'shanstaterna': ('Shanstaterna', 'Shan States', [
        ('Shan States', 'shanstaterna', 'Shanstaterna', '#8a9a5a', {'en': 'Shan States', 'wikidata': 'Q4765854'}),
    ]),
    'ostra-gangadynastin': ('Östra Gangadynastin', 'Eastern Ganga dynasty', [
        ('Eastern Ganga Kingdom', 'ostra-gangadynastin', 'Östra Gangadynastin', '#b07a5a', {'en': 'Eastern Ganga dynasty', 'wikidata': 'Q250515'}),
    ]),
    'maitrakadynastin': ('Maitrakadynastin', 'Maitraka dynasty', [
        ('Maitraka Dynasty', 'maitrakadynastin', 'Maitrakadynastin', '#7a6aa0', {'en': 'Maitraka dynasty', 'wikidata': 'Q6737189'}),
    ]),
    'bengalsultanatet': ('Bengalsultanatet', 'Sultanate of Bengal', [
        ('Sultanate of Bengal', 'bengalsultanatet', 'Bengalsultanatet', '#4a8a6a', {'en': 'Sultanate of Bengal', 'wikidata': 'Q4083686'}),
    ]),
    'chenla': ('Chenla', 'Chenla', [
        ('Chenla', 'chenla', 'Chenla', '#a08a4a', {'en': 'Chenla', 'wikidata': 'Q1057118'}),
    ]),
    'senadynastin': ('Senadynastin', 'Sena dynasty', [
        ('Sena Dynasty', 'senadynastin', 'Senadynastin', '#a06a7a', {'en': 'Sena dynasty', 'wikidata': 'Q2428714'}),
    ]),
    'sundariket': ('Sundariket', 'Sunda Kingdom', [
        ('Sunda Kingdom', 'sundariket', 'Sundariket', '#5a9aa0', {'en': 'Sunda Kingdom', 'wikidata': 'Q1469742'}),
    ]),
    'kakatiya-dynastin': ('Kakatiya-dynastin', 'Kakatiya dynasty', [
        ('Kakatiya Dynasty', 'kakatiya-dynastin', 'Kakatiya-dynastin', '#9a8a6a', {'en': 'Kakatiya dynasty', 'wikidata': 'Q2086556'}),
    ]),
    # Medeltidens luckor, steg 3 omgång 3 (#645, 2026-12-04): de största luckorna 500–1500 med provår vart 25:e år, som i omgång 1 och 2.
    # Cliopatrias Wikidata-id är staten för alla elva (Special:EntityData 2026-12-04); Asuka Japan (Q210688) och Nara Japan (Q189178) är perioderna, som Heian Japan.
    # Norra Kina 534–589 (Västra och Östra Wei, Norra Qi, Norra Zhou) och Chendynastin i söder saknades helt mellan Norra Wei (till 533),
    # Liangdynastin (till 560) och Suidynastin (från 587); ingen av de elva överlappar ett rike vi har. Svenska namn är Wikidatas svenska
    # etiketter (de fyra Wei-, Qi- och Zhoudynastierna, Chendynastin och Ashikaga-shogunatet). Kungariket Ganzhou, Kungariket Khotan och Enade
    # Silla saknar svensk etikett och svensk artikel (sitelinks), så namnet är Cliopatrias eller engelska Wikipedias namn med typordet (Kingdom, Unified) översatt, som
    # Khaldjidynastin; Asukaperiodens och Naraperiodens Japan är bildade som Heianperiodens Japan (docs/ordlista-oversattning.md 9.9). Ashikaga-shogunatet stannar
    # vid 1467: Cliopatrias perioder 1468–1571 är cirka 900–1 100 km². Väntar: Lohara Dynasty (Cliopatrias gräns ligger norr och väster om
    # Kashmirdalen, medan posten Kashmir samtidigt täcker dalen; vilken post som är staten går inte att avgöra ur Cliopatria), Ziyadid dynasty
    # (Wikidata anger inga år, och Cliopatria fortsätter till 1138), Karkota Dynasty (Cliopatria ritar riket 592–625 i dagens norra
    # Afghanistan, långt från Kashmir), Kingdom of Italy (Cliopatrias id Q172579 är kungariket 1861–1946; posterna 587–969 är både
    # langobardernas rike och det medeltida kungariket) och Qara Qoyunlu och Jalayirid Sultanate (lydriken i INFLUENCE_NAMES).
    'vastra-weidynastin': ('Västra Weidynastin', 'Western Wei', [
        ('Western Wei', 'vastra-weidynastin', 'Västra Weidynastin', '#5a8aa8', {'en': 'Western Wei', 'wikidata': 'Q1143164'}),
    ]),
    'ostra-weidynastin': ('Östra Weidynastin', 'Eastern Wei', [
        ('Eastern Wei', 'ostra-weidynastin', 'Östra Weidynastin', '#7a9a5a', {'en': 'Eastern Wei', 'wikidata': 'Q307069'}),
    ]),
    'norra-qidynastin': ('Norra Qidynastin', 'Northern Qi', [
        ('Northern Qi', 'norra-qidynastin', 'Norra Qidynastin', '#a0805a', {'en': 'Northern Qi', 'wikidata': 'Q1143524'}),
    ]),
    'norra-zhoudynastin': ('Norra Zhoudynastin', 'Northern Zhou', [
        ('Northern Zhou', 'norra-zhoudynastin', 'Norra Zhoudynastin', '#6a7aa8', {'en': 'Northern Zhou', 'wikidata': 'Q551067'}),
    ]),
    'chendynastin': ('Chendynastin', 'Chen dynasty', [
        ('Chen Dynasty', 'chendynastin', 'Chendynastin', '#5a9a7a', {'en': 'Chen dynasty', 'wikidata': 'Q62454'}),
    ]),
    'kungariket-ganzhou': ('Kungariket Ganzhou', 'Ganzhou Uyghur Kingdom', [
        ('Ganzhou Kingdom', 'kungariket-ganzhou', 'Kungariket Ganzhou', '#a09a5a', {'en': 'Ganzhou Uyghur Kingdom', 'wikidata': 'Q1000124'}),
    ]),
    'asukaperiodens-japan': ('Asukaperiodens Japan', 'Asuka Japan', [
        ('Asuka Japan', 'asukaperiodens-japan', 'Asukaperiodens Japan', '#a05a6a', {'en': 'Asuka Japan', 'wikidata': 'Q210688'}),
    ]),
    # Nara Japan (Q189178, perioden) efter historikerns granskning: stänger luckan 710–792 mellan Asuka och Heian
    'naraperiodens-japan': ('Naraperiodens Japan', 'Nara Japan', [
        ('Nara Japan', 'naraperiodens-japan', 'Naraperiodens Japan', '#9a6a7a', {'en': 'Nara Japan', 'wikidata': 'Q189178'}),
    ]),
    'ashikaga-shogunatet': ('Ashikaga-shogunatet', 'Ashikaga shogunate', [
        ('Ashikaga Shogunate', 'ashikaga-shogunatet', 'Ashikaga-shogunatet', '#8a5a9a',
         {'en': 'Ashikaga shogunate', 'wikidata': 'Q1154406', 'years': (1344, 1467)}),
    ]),
    'kungariket-khotan': ('Kungariket Khotan', 'Kingdom of Khotan', [
        ('Kingdom of Khotan', 'kungariket-khotan', 'Kungariket Khotan', '#5aa08a', {'en': 'Kingdom of Khotan', 'wikidata': 'Q914898'}),
    ]),
    'enade-silla': ('Enade Silla', 'Unified Silla', [
        ('Unified Silla', 'enade-silla', 'Enade Silla', '#4a8aa0', {'en': 'Unified Silla', 'wikidata': 'Q715257'}),
    ]),
    # Medeltidens luckor, steg 3 omgång 5 (#645, 2026-12-04): de lägsta provåren 500–1500 (vart 25:e år) var 925, 950 och 1375. De två
    # första är Kina under De fem dynastierna och De tio rikena: (Five Dynasties and Ten Kingdoms) är Cliopatrias samlade post, och delarna
    # tas här som egna riken med Cliopatrias år (som följer den samlade postens perioder 911, 922, 926, 936, 947, 960 och 970; skillnaderna
    # mot Wikidata står i rutan Om kartan). Efter historikerns granskning klipps de riken som Cliopatria ritar efter källornas slutår vid
    # slutåret med years, som Hamdaniddynastin (Senare Liang 923, Senare Han 951, Chu 951, Senare Shu 965, Jingnan 963, Södra Han 971,
    # Södra Tang 976, Wu 937, Sarbadarerna 1381); Wuyue och Min står kvar ett år efter. Senare Zhou byggs av Cliopatrias Later Han
    # 952–959 och Later Zhou 960. label: geografens etikettpunkter i rikets kärna (Södra Han, Södra Tang, Wu). Wikidata-id ur Special:EntityData 2026-12-04. Cliopatrias id för Later Han (Q957429), Min
    # (Q224634) och Southern Wu (Q107994370) är förgreningssidor; rätt id är Q1069829, Q1192067 och Q1323195 (Yang Wu), funna via engelska
    # Wikipedias artiklar Later Han (Five Dynasties), Min (Ten Kingdoms) och förgreningssidan Southern Wu. Later Jin har också en post
    # 911–921, före rikets grundande (Wikidata 936–947), som years tar bort. Sarbadars (Q1931074, staten 1337–1381) lyfter 1375. Svenska
    # namn är Wikidatas svenska etiketter; Senare Liang, Senare Tang och Senare Jin får etiketternas dynastiform (Senare Liang är redan De
    # sexton kungadömenas rike), Chu (De tio rikena) är svenska Wikipedias titel (Chu är staten före Kristus), och Sarbadarerna saknar
    # svensk etikett och artikel och är bildat som Kartiderna; Wu och Min får svenska Wikipedias titlar Wu (De tio rikena) och Min (De tio
    # rikena) (docs/ordlista-oversattning.md 9.13). Väntar eller fälls: Former Jin (Q6201794, Jin 896–923, Cliopatria 922–925), Qi Kingdom (Q1319681) och Yan
    # Kingdom (Q1291919, Wikidata 911–914, Cliopatria 911–921) är korta eller ritade efter sitt slutår; Sind-Samma Dynasty, Kingdom of
    # Sicily, Beylik of Karaman, Nicaean Empire, Hanthawaddy Kingdom, Lan Na Kingdom och Kingdom of Galicia lyfter inte de lägsta
    # provåren och väntar på nästa omgång; White Horde och Blue Horde väntar som förut.
    'senare-liangdynastin': ('Senare Liangdynastin', 'Later Liang dynasty', [
        ('Later Liang Dynasty', 'senare-liangdynastin', 'Senare Liangdynastin', '#8a7a4a', {'en': 'Later Liang dynasty', 'wikidata': 'Q783489', 'years': (911, 923)}),
    ]),
    'senare-tangdynastin': ('Senare Tangdynastin', 'Later Tang', [
        ('Later Tang', 'senare-tangdynastin', 'Senare Tangdynastin', '#a0704a', {'en': 'Later Tang', 'wikidata': 'Q1143126'}),
    ]),
    'senare-jindynastin': ('Senare Jindynastin', 'Later Jin dynasty', [
        ('Later Jin', 'senare-jindynastin', 'Senare Jindynastin', '#7a8aa0', {'en': 'Later Jin dynasty', 'wikidata': 'Q1154540', 'years': (936, 946)}),
    ]),
    'senare-han': ('Senare Han', 'Later Han dynasty', [
        ('Later Han', 'senare-han', 'Senare Han', '#9a6a5a', {'en': 'Later Han dynasty', 'wikidata': 'Q1069829', 'years': (947, 951)}),
    ]),
    # Senare Zhou (Wikidata 951–960): Cliopatria ritar Later Zhou bara 960; 952–959 är Cliopatrias Later Han-polygon (historikerns granskning)
    'senare-zhou': ('Senare Zhou', 'Later Zhou dynasty', [
        (['Later Han', 'Later Zhou'], 'senare-zhou', 'Senare Zhou', '#8a5a6a', {'en': 'Later Zhou dynasty', 'wikidata': 'Q1154556', 'years': (952, 960)}),
    ]),
    'tidigare-shu': ('Tidigare Shu', 'Former Shu', [
        ('Former Shu', 'tidigare-shu', 'Tidigare Shu', '#5a9a6a', {'en': 'Former Shu', 'wikidata': 'Q571453'}),
    ]),
    'senare-shu': ('Senare Shu', 'Later Shu', [
        ('Later Shu', 'senare-shu', 'Senare Shu', '#6aa07a', {'en': 'Later Shu', 'wikidata': 'Q526507', 'years': (936, 965)}),
    ]),
    'jingnan': ('Jingnan', 'Jingnan', [
        ('Jingnan', 'jingnan', 'Jingnan', '#a08a6a', {'en': 'Jingnan', 'wikidata': 'Q1325075', 'years': (926, 963)}),
    ]),
    'norra-han': ('Norra Han', 'Northern Han', [
        ('Northern Han', 'norra-han', 'Norra Han', '#6a6a9a', {'en': 'Northern Han', 'wikidata': 'Q1141471'}),
    ]),
    'chu-tio-rikena': ('Chu (De tio rikena)', 'Ma Chu', [
        ('Southern Chu', 'chu-tio-rikena', 'Chu (De tio rikena)', '#9a5a7a', {'en': 'Ma Chu', 'wikidata': 'Q1192347', 'years': (911, 951)}),
    ]),
    'sodra-han': ('Södra Han', 'Southern Han', [
        ('Southern Han', 'sodra-han', 'Södra Han', '#4a9a8a', {'en': 'Southern Han', 'wikidata': 'Q1198071', 'years': (911, 971), 'label': (112.5, 23.2)}),
    ]),
    'sodra-tang': ('Södra Tang', 'Southern Tang', [
        ('Southern Tang', 'sodra-tang', 'Södra Tang', '#b0805a', {'en': 'Southern Tang', 'wikidata': 'Q1326742', 'years': (960, 976), 'label': (116.0, 28.6)}),
    ]),
    'wu-tio-rikena': ('Wu (De tio rikena)', 'Wu (Ten Kingdoms)', [
        ('Southern Wu', 'wu-tio-rikena', 'Wu (De tio rikena)', '#7a9a4a', {'en': 'Wu (Ten Kingdoms)', 'wikidata': 'Q1323195', 'years': (911, 937),
                                                                         'label': (118.0, 31.5)}),
    ]),
    'wuyue': ('Wuyue', 'Wuyue', [
        ('Wuyue', 'wuyue', 'Wuyue', '#4a7aa0', {'en': 'Wuyue', 'wikidata': 'Q1193822'}),
    ]),
    'min-tio-rikena': ('Min (De tio rikena)', 'Min (Ten Kingdoms)', [
        ('Min', 'min-tio-rikena', 'Min (De tio rikena)', '#a06a8a', {'en': 'Min (Ten Kingdoms)', 'wikidata': 'Q1192067'}),
    ]),
    'sarbadarerna': ('Sarbadarerna', 'Sarbadars', [
        ('Sarbadars', 'sarbadarerna', 'Sarbadarerna', '#8a6a4a', {'en': 'Sarbadars', 'wikidata': 'Q1931074', 'years': (1344, 1381)}),
    ]),
    # Medeltidens luckor, steg 3 omgång 4 (#645, 2026-12-04): de största luckorna 500–1500 med provår vart 25:e år, som i omgång 1–3.
    # Cliopatrias Wikidata-id är staten eller dynastin för alla tio (Special:EntityData 2026-12-04). Pallava (Late Pallava Empire,
    # Q466803) tas i #646 omgång 4 (antikens luckor) och är därför inte med här. Pandya Dynasty (592–921) och
    # Pandya Empire (1216–1325) har samma id (Q844910) och är en del. Svenska namn är Wikidatas svenska etiketter (Pandyas,
    # Hoysala, Ghassaniderna, Kartiderna, Hertigdömet Bretagne med versal); Kungariket Ava, Kashmirsultanatet, Chandelariket,
    # Gahadavaladynastin och Maukharidynastin saknar svensk etikett och svensk artikel (sitelinks), så namnet är engelska Wikipedias
    # eller Cliopatrias namn med typordet översatt, som Khaldjidynastin (docs/ordlista-oversattning.md 9.12). Väntar eller fälls:
    # Harsha's Empire (id:t Q216895 är kejsaren Harsha, en människa), Bavarians (Q13048507 är folket), Shirvan (Q638064 beskrivs som region),
    # Mahdids (Wikidata 1159–1174, Cliopatria 1169–1506), Aquitaine (Q1179 är regionen), Magyars (folket), Barghawata Conference
    # (id:t är staden Casablanca), Water Chenla (samma id som Chenla, som vi har) och delarna av (Five Dynasties and Ten Kingdoms):
    # tillsammans den största luckan, men arton poster vars år följer Cliopatrias provår (till exempel Later Zhou bara 960, Wikidata
    # 951–960), så de behöver en egen omgång. Kashmir, Lohara Dynasty och Karkota Dynasty väntar som förut (Kashmirs id är regionen).
    'pandyas': ('Pandyas', 'Pandya dynasty', [
        (['Pandya Dynasty', 'Pandya Empire'], 'pandyas', 'Pandyas', '#a07a4a', {'en': 'Pandya dynasty', 'wikidata': 'Q844910'}),
    ]),
    'kungariket-ava': ('Kungariket Ava', 'Kingdom of Ava', [
        ('Ava Kingdom', 'kungariket-ava', 'Kungariket Ava', '#6a9a6a', {'en': 'Kingdom of Ava', 'wikidata': 'Q2500952'}),
    ]),
    'kashmirsultanatet': ('Kashmirsultanatet', 'Kashmir Sultanate', [
        ('Kashmiri Sultanate', 'kashmirsultanatet', 'Kashmirsultanatet', '#5a8a7a', {'en': 'Kashmir Sultanate', 'wikidata': 'Q123027565'}),
    ]),
    'chandelariket': ('Chandelariket', 'Chandela Empire', [
        ('Chandela Kingdom', 'chandelariket', 'Chandelariket', '#a0605a', {'en': 'Chandela Empire', 'wikidata': 'Q2039087'}),
    ]),
    'gahadavaladynastin': ('Gahadavaladynastin', 'Gahadavala dynasty', [
        ('Gahadavala Dynasty', 'gahadavaladynastin', 'Gahadavaladynastin', '#7a7aa0', {'en': 'Gahadavala dynasty', 'wikidata': 'Q1147823'}),
    ]),
    'maukharidynastin': ('Maukharidynastin', 'Maukhari dynasty', [
        ('Maukhari Dynasty', 'maukharidynastin', 'Maukharidynastin', '#9a8a5a', {'en': 'Maukhari dynasty', 'wikidata': 'Q12448145'}),
    ]),
    'ghassaniderna': ('Ghassaniderna', 'Ghassanids', [
        ('Ghassanids', 'ghassaniderna', 'Ghassaniderna', '#b08a6a', {'en': 'Ghassanids', 'wikidata': 'Q733668'}),
    ]),
    'kartiderna': ('Kartiderna', 'Kartids', [
        ('Kartids', 'kartiderna', 'Kartiderna', '#7a5a8a', {'en': 'Kartids', 'wikidata': 'Q1734616'}),
    ]),
    'hoysala': ('Hoysala', 'Hoysala Empire', [
        ('Hoysala Kingdom', 'hoysala', 'Hoysala', '#8a9a5a', {'en': 'Hoysala Empire', 'wikidata': 'Q466581'}),
    ]),
    'hertigdomet-bretagne': ('Hertigdömet Bretagne', 'Duchy of Brittany', [
        ('Duchy of Brittany', 'hertigdomet-bretagne', 'Hertigdömet Bretagne', '#4a7a9a', {'en': 'Duchy of Brittany', 'wikidata': 'Q71747'}),
    ]),
    # Medeltidens luckor, steg 3 omgång 6 (#645, 2026-12-04): de kandidater som väntade i omgång 5. Lägsta provåret 500–1500 (vart
    # 25:e år) var 1375, där Cliopatria delar Gyllene horden i White Horde och Blue Horde 1363–1384 (Golden Horde saknas de åren).
    # Cliopatrias Wikidata-id är staten eller dynastin för alla nio (Special:EntityData 2026-12-04). Klippning vid källornas slutår
    # med years, som i omgång 5: Sind-Samma Dynasty 1524 (engelska Wikipedia 1351–1524, Wikidata 1335–1520, Cliopatria till 1525),
    # Nicaean Empire 1261 (Wikidata och engelska Wikipedia 1204–1261, Cliopatria till 1278), Hanthawaddy Kingdom 1539 (källorna:
    # Nedre Burma 1287–1539 och 1550–1552; Cliopatria ritar en mindre rest 1540–1546), Kingdom of the Suebi 585 (källorna 409–585,
    # Cliopatria till 586) och Blue Horde 1384 (engelska Wikipedia: Toqtamysh enade horderna 1380, Wikidata till 1395; Cliopatria
    # ritar Golden Horde över samma land från 1385 och en rest på Krim 1402–1449). Kingdom of Sicily: skip tar bort 1279–1284, en
    # fläck på cirka 550 km² i södra Grekland. White Horde och Blue Horde väntade förut för att de överlappar Gyllene horden i
    # regionen ryssland-sibirien; med Blue Horde klippt vid 1384 överlappar de inte Golden Horde i Cliopatria, och de förenklas för
    # sig (inte i SHARED_REGIONS). Färgnamnen är omstridda i historieskrivningen (rutan Om kartan). Svenska namn: Kungariket
    # Sicilien och Kejsardömet Nicaea är Wikidatas och svenska Wikipedias, Svebiska riket svenska Wikipedias titel (Wikidata
    # "Suebiernas kungarike"); Sammadynastin, Karamaniderna, Kungariket Hanthawaddy, Lan Na, Vita horden och Blå horden saknar svensk
    # etikett och artikel och är bildade som Khaldjidynastin, Kartiderna, Kungariket Ava och Gyllene horden (docs/ordlista-oversattning.md
    # 9.15). Väntar: Kingdom of Galicia (Q303421). Engelska Wikipedia ger ett eget kungarike 910 (Ordoño II, som 914 också fick León)
    # och 1065–1072 (García II), vilket passar Cliopatrias 911–921 och 1066–1071, och kröningen 1111; men Cliopatrias 1034–1039 saknar
    # stöd i källorna, och Wikidata räknar riket 910–1833 som en statsunion (historikerns granskning). Okontrollerad lucka: Emirate of
    # Sicily (Cliopatria 850–1093; id:t Q118780154 är inte öppnat). Fälls som förut: Qara Qoyunlu och Jalayirid Sultanate (lydriken i
    # INFLUENCE_NAMES).
    'sammadynastin': ('Sammadynastin', 'Samma dynasty', [
        ('Sind-Samma Dynasty', 'sammadynastin', 'Sammadynastin', '#9a7a5a', {'en': 'Samma dynasty', 'wikidata': 'Q27260', 'years': (1344, 1524)}),
    ]),
    'kungariket-sicilien': ('Kungariket Sicilien', 'Kingdom of Sicily', [
        ('Kingdom of Sicily', 'kungariket-sicilien', 'Kungariket Sicilien', '#a05a4a', {'en': 'Kingdom of Sicily', 'wikidata': 'Q188586',
                                                                                       'skip': [(1279, 1284)]}),
    ]),
    'karamaniderna': ('Karamaniderna', 'Karamanids', [
        ('Beylik of Karaman', 'karamaniderna', 'Karamaniderna', '#7a8a5a', {'en': 'Karamanids', 'wikidata': 'Q1469100'}),
    ]),
    'kejsardomet-nicaea': ('Kejsardömet Nicaea', 'Empire of Nicaea', [
        ('Nicaean Empire', 'kejsardomet-nicaea', 'Kejsardömet Nicaea', '#8a5aa0', {'en': 'Empire of Nicaea', 'wikidata': 'Q181254', 'years': (1206, 1261)}),
    ]),
    'kungariket-hanthawaddy': ('Kungariket Hanthawaddy', 'Hanthawaddy Kingdom', [
        ('Hanthawaddy Kingdom', 'kungariket-hanthawaddy', 'Kungariket Hanthawaddy', '#5a9a7a',
         {'en': 'Hanthawaddy Kingdom', 'wikidata': 'Q1572529', 'years': (1294, 1539)}),
    ]),
    'lan-na': ('Lan Na', 'Lan Na', [
        (['Lan Na Kingdom', 'Lan Na'], 'lan-na', 'Lan Na', '#a0904a', {'en': 'Lan Na', 'wikidata': 'Q1059707'}),
    ]),
    'vita-horden': ('Vita horden', 'White Horde', [
        ('White Horde', 'vita-horden', 'Vita horden', '#b0a080', {'en': 'White Horde', 'wikidata': 'Q2553863'}),
    ]),
    'bla-horden': ('Blå horden', 'Blue Horde', [
        ('Blue Horde', 'bla-horden', 'Blå horden', '#5a7aa0', {'en': 'Blue Horde', 'wikidata': 'Q644979', 'years': (1363, 1384)}),
    ]),
    'svebiska-riket': ('Svebiska riket', 'Kingdom of the Suebi', [
        ('Kingdom of the Suebi', 'svebiska-riket', 'Svebiska riket', '#6a8aa0', {'en': 'Kingdom of the Suebi', 'wikidata': 'Q1048918', 'years': (414, 585)}),
    ]),
    # Antiken omgång 8 (#646, 2026-12-05): de kvarvarande luckorna 1500 f.Kr.–500 (otäckt yta × år, vart 5:e år, räknat med omgång 7)
    # där Wikidata-id:t är staten (eller, för Minoiska kulturen, ett kulturområde som Mykenska kulturen) och huvudstaden ligger i eller
    # nära Cliopatrias yta. Bara fem kandidater höll. Cliopatrias id för Western Chu (Q1151705) är Chu–Han-kriget, så id:t här är
    # Wikidatas post för riket (Q13414776, utan artikel i engelska Wikipedia; noten bygger på artiklarna Eighteen Kingdoms och
    # Chu–Han Contention). Svenska namn: Burgundernas kungarike och Minoiska kulturen är Wikidatas svenska etiketter; Västra Chu, Avanti
    # och Matsya är egna (ordlistan 9.20). Minoiska kulturen är ett kulturområde (areaKind culture sätts i index.json, som för Mykenska
    # kulturen). Klippta med years: Västra Chu från 206 f.Kr. (Wikidata; Cliopatria har ytan redan 208–207 f.Kr., då Chu var rebellernas
    # rike före Xiang Yus arton kungariken) och Burgundernas kungarike till 534 (Wikidata och Wikipedia 411–534; Cliopatrias poster med
    # samma namn 602–660 är ett frankiskt underkungarike). Cliopatrias andra post med Q13590051, Burgundians 154–346 (mittpunkt i dagens Polen), är
    # folket före riket och har ett annat namn, så den tas inte med (som i omgång 4). Gruppernas ytor förenklas finare (OVERRIDES och
    # DECIMALS nedan, geografens granskning). Fälls: Janapada of Kāśī (Wikidata och Wikipedia: erövrat av Kosala omkring
    # 600 f.Kr., Cliopatria 600–451 f.Kr., alltså helt efter källornas slut), Janapada of Aśmaka (huvudstaden Bodhan cirka 85 km söder om
    # ytan), Janapada of Malla (två republiker i Vajjiförbundet som en yta), Janapada of Vajji (ett förbund, som Achaean League),
    # Janapada of Cedī och Kamboja (id:na är folk), Janapada of Magadha (Q234009 är både region, folk och kungariket genom alla senare
    # dynastier, som har egna grupper; Wikipedia låter Haryankadynastin börja omkring 544 f.Kr.), Kingdom of Thuringia (id:t är drottning
    # Basina; Wikidata har bara folket Q160892) och Thuringian states (id:t är 1900-talets delstater), övriga arton kungariken än Västra
    # Chu (Cliopatrias id är listan Q5349053 eller Han = Saruhan; tre år var), Lombards, Visigoths, Angles, Molossians och Mamertines
    # (folk), Aetolian League och Second Athenian League (förbund), Trưng sisters och Ankhwennefer (personer), Rhodes (Cliopatrias
    # Wikipedia-sida är ön), Assyrian Egypt (en händelse), Laomedon och Perdiccas (personer), Italian City-States (stadsstater i bundsförvantskriget, kräver beslut),
    # Tamna (Korea) och Kingdom of Armenia 429–489 (gruppen Kungariket Armenien slutar med years 428), samt tidigare bortval.
    'burgundernas-kungarike': ('Burgundernas kungarike', 'Kingdom of the Burgundians', [
        ('Burgundian Kingdom', 'burgundernas-kungarike', 'Burgundernas kungarike', '#9a6a8a',
         {'en': 'Kingdom of the Burgundians', 'wikidata': 'Q13590051', 'years': (411, 534)}),
    ]),
    'vastra-chu': ('Västra Chu', 'Western Chu', [
        ('Western Chu', 'vastra-chu', 'Västra Chu', '#a0704a', {'en': 'Western Chu', 'wikidata': 'Q13414776', 'years': (-205, -201)}),
    ]),
    'avanti': ('Avanti', 'Avanti', [
        ('Janapada of Avanti', 'avanti', 'Avanti', '#8a7a4a', {'en': 'Avanti', 'wikidata': 'Q4827705'}),
    ]),
    'matsya': ('Matsya', 'Matsya', [
        ('Janapada of Matsya', 'matsya', 'Matsya', '#4a7a8a', {'en': 'Matsya', 'wikidata': 'Q2665398'}),
    ]),
    'minoiska-kulturen': ('Minoiska kulturen', 'Minoan civilization', [
        ('Minoan civilization', 'minoiska-kulturen', 'Minoiska kulturen', '#b08a6a', {'en': 'Minoan civilization', 'wikidata': 'Q134178'}),
    ]),
    # Medeltidens luckor, steg 3 omgång 7 (#645, 2026-12-05): de lägsta provåren 500–1500 (vart 25:e år, räknat med omgång 6 för
    # #645 och #646) var 750, 925, 625, 1025, 1050 och 675 (89–90 %). Wikidata-id ur Special:EntityData 2026-12-05. Cliopatrias id för
    # Harsha's Empire (Q216895) är kejsaren Harsha, en människa, och för Kannauj-Varman Dynasty (Q614890) staden Kannauj; rätt id är
    # Pushyabhuti dynasty (Q28109312) och Varman dynasty of Kannauj (Q104880990), funna via engelska Wikipedias artiklar Harsha och
    # Yashovarman (faktarutornas dynasty). Klippning med years vid källornas slutår, som i omgång 5 och 6: Varman till 770 (Cliopatria
    # 771), Ziyadid till 1018 (engelska Wikipedia 819–1018, Wikidata utan år, Cliopatria till 1138) och Chandra till 1050 (engelska
    # Wikipedia 370–1050, Cliopatria till 1055). Pushyabhuti stannar vid 646: Cliopatria ritar 647–655 bara cirka 161 000 km² i
    # Bengalen, långt från huvudstäderna Thanesar och Kannauj, och Harsha dog omkring 647 utan arvinge. Taifa of Badajoz: skip tar bort
    # 1147–1151, cirka 4 500 km² som helt ligger inom Almoravid Dynasty i Cliopatria (den andra taifan 1144–1150 saknas därför, rutan
    # Om kartan). Svenska namn: Silla, Kungariket Mataram, Bagratidkungariket Armenien, Kungariket Kroatien och Hammadider är Wikidatas
    # svenska etiketter; Pushyabhutidynastin, Varmandynastin (Kannauj), Dabuyiderna, Ziyadiderna, Khadgadynastin, Chandradynastin och
    # Taifan Badajoz saknar svensk etikett och artikel och är bildade som Khaldjidynastin och Kartiderna (docs/ordlista-oversattning.md
    # 9.17). Väntar eller fälls: Turks (id:t Q2118293 är den legendariske Oghuz Khagan; vilken stat posterna 666–756 avser går inte att
    # avgöra ur Cliopatria), Upper Burgundy (Q33235; Cliopatria räknar riket till (Carolingian Empire), och frankerriket i repot täcker
    # Cliopatrias Upper Burgundy 887–959 utom högst cirka 1 100 km² längs kanten, kontrollerat mot filerna 2026-12-05; bara Italien
    # 922–925 är en lucka), Fihrids (Q5448100 är en släkt, och Cliopatria har bara 750–756), Samo's Empire (Cliopatrias id Q149427 är
    # enligt historikergranskningen riket Samo's realm, 623/631–658, inte personen Samo, Q295168, som engelska Wikipedias artikel leder
    # till; Cliopatria ritar det 623–660 med cirka 188 000–211 000 km²; väntar till nästa omgång), Old Great Bulgaria (den enda luckan,
    # 674–681, ligger efter källornas slutår 668), Grand Principality of Serbia (Cliopatrias post Principality of Serbia 922–925 har
    # id:t för storfurstendömet 1084–1217), Seljuk Dynasty 1000–1033 (cirka 292 000 km², dynastin före Seldjukiska riket; gränsen är
    # omstridd och lämnas åt en människa), Emirate of Sicily (Q118780154, kontrollerat; Wikidata har P571 827, men beskrivningen säger
    # 948–1091; luckan är bara cirka 22 000 km²), Kingdom of Lazica 638–777 (cirka 18 000–24 000 km²; hör till
    # #646:s grupp lazica, som inte är ihopslagen), Carantania, Sajid Dynasty, Kingdom of Vaspurakan, Duchy of Bohemia och Taifa of
    # Toledo (mindre luckor, nästa omgång). Kashmir, Lohara Dynasty, Karkota Dynasty, Kingdom of Italy och Kingdom of Galicia väntar som
    # förut.
    # Namnet anger både dynastin och att ytan är Harshas rike 612–646 (historikergranskningen 2026-12-05). Silla har en egen färg,
    # skild från Enade Silla (#4a8aa0), Koguryo och Tangdynastin. label: geografens etikettpunkter, Ziyadiderna nära Zabid och
    # Hammadider vid kusten, innanför alla perioder (prövat 2026-12-05).
    # Engelska namnet med typografisk apostrof, som i datan (#2903); Cliopatrias namn har rak apostrof
    'pushyabhutidynastin': ('Pushyabhutidynastin (Harshas rike)', 'Pushyabhuti dynasty (Harsha’s empire)', [
        ("Harsha's Empire", 'pushyabhutidynastin', 'Pushyabhutidynastin (Harshas rike)', '#b08a4a',
         {'en': 'Pushyabhuti dynasty (Harsha’s empire)', 'wikidata': 'Q28109312', 'years': (612, 646)}),
    ]),
    'varmandynastin-kannauj': ('Varmandynastin (Kannauj)', 'Varman dynasty of Kannauj', [
        ('Kannauj-Varman Dynasty', 'varmandynastin-kannauj', 'Varmandynastin (Kannauj)', '#9a6a8a',
         {'en': 'Varman dynasty of Kannauj', 'wikidata': 'Q104880990', 'years': (732, 770)}),
    ]),
    'dabuyiderna': ('Dabuyiderna', 'Dabuyid dynasty', [
        ('Dabuyid Dynasty', 'dabuyiderna', 'Dabuyiderna', '#6a9a7a', {'en': 'Dabuyid dynasty', 'wikidata': 'Q2816439'}),
    ]),
    'silla': ('Silla', 'Silla', [
        ('Silla', 'silla', 'Silla', '#b0905a', {'en': 'Silla', 'wikidata': 'Q28456'}),
    ]),
    'kungariket-mataram': ('Kungariket Mataram', 'Mataram kingdom', [
        ('Mataram Kingdom', 'kungariket-mataram', 'Kungariket Mataram', '#a07a5a', {'en': 'Mataram kingdom', 'wikidata': 'Q402580'}),
    ]),
    'ziyadiderna': ('Ziyadiderna', 'Ziyadid dynasty', [
        ('Ziyadid dynasty', 'ziyadiderna', 'Ziyadiderna', '#8a7a4a', {'en': 'Ziyadid dynasty', 'wikidata': 'Q207017', 'years': (866, 1018),
                                                                                    'label': (43.3, 14.5)}),
    ]),
    'bagratidkungariket-armenien': ('Bagratidkungariket Armenien', 'Bagratid Armenia', [
        ('Bagratid Armenia', 'bagratidkungariket-armenien', 'Bagratidkungariket Armenien', '#a05a6a', {'en': 'Bagratid Armenia', 'wikidata': 'Q2622868'}),
    ]),
    'khadgadynastin': ('Khadgadynastin', 'Khadga dynasty', [
        ('Khadga Dynasty', 'khadgadynastin', 'Khadgadynastin', '#7a6aa0', {'en': 'Khadga dynasty', 'wikidata': 'Q6398879'}),
    ]),
    'chandradynastin': ('Chandradynastin', 'Chandra dynasty', [
        ('Chandra Dynasty', 'chandradynastin', 'Chandradynastin', '#5a8a9a', {'en': 'Chandra dynasty', 'wikidata': 'Q5032034', 'years': (900, 1050)}),
    ]),
    'kungariket-kroatien': ('Kungariket Kroatien', 'Kingdom of Croatia', [
        ('Kingdom of Croatia', 'kungariket-kroatien', 'Kungariket Kroatien', '#5a6aa0', {'en': 'Kingdom of Croatia', 'wikidata': 'Q858841'}),
    ]),
    'hammadider': ('Hammadider', 'Hammadid dynasty', [
        ('Hammadid Dynasty', 'hammadider', 'Hammadider', '#9a8a6a', {'en': 'Hammadid dynasty', 'wikidata': 'Q588672', 'label': (4.5, 36.7)}),
    ]),
    'taifan-badajoz': ('Taifan Badajoz', 'Taifa of Badajoz', [
        ('Taifa of Badajoz', 'taifan-badajoz', 'Taifan Badajoz', '#6a7a9a', {'en': 'Taifa of Badajoz', 'wikidata': 'Q276841',
                                                                                    'skip': [(1147, 1151)]}),
    ]),
    # Medeltidens luckor, steg 3 omgång 8 (#645, 2026-12-05): kandidater bland de lägsta provåren 500–1500 (vart 25:e år; 675, 750,
    # 925, 1025, 1050, 1475 och 1500 efter omgång 7 för #645 och #646), där Wikidata-id:t är staten eller dynastin (Special:EntityData/
    # wbgetentities 2026-12-05) och huvudstaden ligger i eller nära Cliopatrias yta (haversine, koordinater ur Wikidata). Cliopatrias id
    # för Tahirid Sultanate (Q373981) är tahiriderna i Khorasan 821–873; id:t här är Jemens Tahiridsultanat (Q2342941, engelska
    # Wikipedia). Klippta med years till källornas år: Kungariket Vaspurakan till 1021 (Cliopatria
    # till 1027), Taifan Toledo till 1084 (staden föll 1085; Cliopatrias gräns 1085–1093 omfattar inte Toledo), Kungariket Kediri till
    # 1222 (Wikidata 1221, engelska Wikipedia 1222; Cliopatria till 1226), Lodhidynastin till 1526 (Cliopatria till 1528) och
    # Lêdynastin till 1527 (Mạcdynastins maktövertagande; Cliopatria 1429–1528 och 1534–1571). Sex av rikena förenklas finare (tolerans 0,05, två decimaler; se OVERRIDES nedan). Jaunpursultanatet behåller Cliopatrias
    # 1395–1481: källorna är oense (Wikidata till 1479, engelska Wikipedia till 1494). Svenska namn: Karantanien och Kungariket Kediri
    # är Wikidatas, Furstendömet Kroatien svenska Wikipedias titel (Wikidata "Dalmatiska Kroatien"), Lodhidynastin svenska Wikipedias
    # "Lodhi" med typordet; övriga saknar svensk etikett och artikel och är egna (docs/ordlista-oversattning.md 9.19). Fälls eller
    # väntar: Upper Burgundy (Q33235; ingår i Cliopatrias samlade (Carolingian Empire), som är Frankerriket under karolingerna, och
    # skulle ritas två gånger), Galuh Kingdom (engelska Wikipedias artikel har en varning om omtvistad korrekthet, och källorna är oense
    # om slutet: 900-talet eller 1482), Turks (Q2118293 är Oghuz Khagan; vilken stat ytan kring 72–76° Ö 666–756 avser går inte att avgöra ur Cliopatria), Fihrids
    # (Q5448100 är en släkt), Seljuk Dynasty 990–1039 (dynastin före rikets grundande 1037), Qarmatians (en religiös rörelse), Principality
    # of Serbia (Q1311990 är storfurstendömet 1084–1217, inte Cliopatrias 768–961), Kingdom of Bohemia och Duchy of Bohemia (inom
    # Tysk-romerska riket), Muzaffarids (förgreningssida), Gepids (folket) och Sajid Dynasty (Q3432153, 889–929; struken efter geografens
    # granskning: båda huvudstäderna ligger utanför Cliopatrias yta 898–935, Maragheh cirka 78 km och Ardabil cirka 11 km (27 km från den
    # förenklade ytan), som Tabal i antiken omgång 4; DasKrokodil kan ta med den igen om Cliopatria eller en annan öppen källa rättar ytan). Hubaekje (Q698239), Taifa of Zaragoza (Q33061), Emirate
    # of Sicily (Q118780154, Wikidata 827–1091) och Sosso Empire (Q13099593) är prövade mot Cliopatria men inte källkontrollerade och
    # väntar på nästa omgång.
    'karantanien': ('Karantanien', 'Carantania', [
        ('Carantania', 'karantanien', 'Karantanien', '#7a9a6a', {'en': 'Carantania', 'wikidata': 'Q501754'}),
    ]),
    'furstendomet-kroatien': ('Furstendömet Kroatien', 'Duchy of Croatia', [
        ('Duchy of Croatia', 'furstendomet-kroatien', 'Furstendömet Kroatien', '#6a7aa0', {'en': 'Duchy of Croatia', 'wikidata': 'Q2576305'}),
    ]),
    'kungariket-vaspurakan': ('Kungariket Vaspurakan', 'Kingdom of Vaspurakan', [
        ('Kingdom of Vaspurakan', 'kungariket-vaspurakan', 'Kungariket Vaspurakan', '#a06a7a',
         {'en': 'Kingdom of Vaspurakan', 'wikidata': 'Q5228183', 'years': (911, 1021)}),
    ]),
    'taifan-toledo': ('Taifan Toledo', 'Taifa of Toledo', [
        ('Taifa of Toledo', 'taifan-toledo', 'Taifan Toledo', '#7a8a9a', {'en': 'Taifa of Toledo', 'wikidata': 'Q13534654', 'years': (1010, 1084)}),
    ]),
    'kungariket-kediri': ('Kungariket Kediri', 'Kediri Kingdom', [
        ('Kediri Kingdom', 'kungariket-kediri', 'Kungariket Kediri', '#6a9a8a', {'en': 'Kediri Kingdom', 'wikidata': 'Q756895', 'years': (1046, 1222)}),
    ]),
    'jaunpursultanatet': ('Jaunpursultanatet', 'Jaunpur Sultanate', [
        ('Jaunpur Sultanate', 'jaunpursultanatet', 'Jaunpursultanatet', '#7a6a9a', {'en': 'Jaunpur Sultanate', 'wikidata': 'Q167134'}),
    ]),
    'lodhidynastin': ('Lodhidynastin', 'Lodi dynasty', [
        ('Lodi Dynasty', 'lodhidynastin', 'Lodhidynastin', '#9a9a5a', {'en': 'Lodi dynasty', 'wikidata': 'Q11709', 'years': (1453, 1526)}),
    ]),
    'tahiridsultanatet': ('Tahiridsultanatet', 'Tahirid Sultanate', [
        ('Tahirid Sultanate', 'tahiridsultanatet', 'Tahiridsultanatet', '#8a6a5a', {'en': 'Tahirid Sultanate', 'wikidata': 'Q2342941'}),
    ]),
    'ledynastin': ('Lêdynastin', 'Lê dynasty', [
        ('Lê Dynasty', 'ledynastin', 'Lêdynastin', '#5a8a6a', {'en': 'Lê dynasty', 'wikidata': 'Q10800789', 'years': (1429, 1527)}),
    ]),
    # Täckningsluckor i Afrika och Amerika, steg 5 av #556 (#2917, 2026-12-05; källplanen
    # docs/granskningar/2026-12-05-kallplan-afrika-amerika-fore-1500.md). Wikidata ur Special:EntityData 2026-12-05. Sossoriket är ett rike
    # (Q13099593, historisk stat) mellan Ghanariket och Maliriket. De fyra andra är kulturområden (areaKind culture sätts i index.json, som
    # för Olmeker och Minoiska kulturen). Cliopatrias id för Teotihuacan (Q172613) är den arkeologiska platsen; en post för Teotihuacán som
    # kultur eller stat är inte kontrollerad, så platsens id står kvar och mapNote säger det. Toltec (Q187897) är i Wikidata ett
    # ursprungsfolk som beskrivs som civilisation; Toltec Empire (Q17523945, historisk stat 674–1122) har omstridd status enligt engelska
    # Wikipedia och passar inte ett kulturområde, så folkets id står kvar. Tolteker klipps vid 1168 (Wikidata och Wikipedias faktaruta;
    # Cliopatria till 1187). Gruppen anasazikulturen är Cliopatrias två regionala system (Chaco 850–1151, Aztec 1152–1304) som en grupp;
    # den heter Ancestral Puebloans på alla fem språk (#2917, DasKrokodils beslut: Wikidatas och engelska Wikipedias namn, tillfälligt,
    # eftersom ingen källa för ett svenskt namn har hittats; ordlistan 9.22). Id och filnamn står kvar. mapNote säger att anasazi är det
    # äldre namnet och att dagens pueblofolk ser ordet som nedsättande. Centrum mot ytan (haversine,
    # förenklad yta): Sosso (Boron enligt Wikipedia) inom, Wikidatas huvudstad Koulikoro cirka 86 km utanför; Teotihuacan cirka 7 km,
    # Tula cirka 17 km och El Tajín cirka 27 km utanför; Chaco Canyon och Aztec Ruins inom. Fälls: Norse Greenland (Q582948 är
    # Skandinavernas kolonisering av Amerika, en historisk period; ingen kultur, ytan har en lucka 1272–1362 då Norges grupp täcker
    # Grönland, och Cliopatrias Viking settlements 1028–1325 täcker hela ytan 1072–1271).
    'sossoriket': ('Sossoriket', 'Sosso Empire', [
        ('Sosso Empire', 'sossoriket', 'Sossoriket', '#9a5a4a', {'en': 'Sosso Empire', 'wikidata': 'Q13099593'}),
    ]),
    'teotihuacan': ('Teotihuacán', 'Teotihuacan', [
        ('Teotihuacan', 'teotihuacan', 'Teotihuacán', '#b07a5a', {'en': 'Teotihuacan', 'wikidata': 'Q172613'}),
    ]),
    'tolteker': ('Tolteker', 'Toltecs', [
        ('Toltec', 'tolteker', 'Tolteker', '#a08a5a', {'en': 'Toltecs', 'wikidata': 'Q187897', 'years': (875, 1168)}),
    ]),
    'klassisk-veracruzkultur': ('Klassisk Veracruzkultur', 'Classic Veracruz culture', [
        ('Classic Veracruz Culture', 'klassisk-veracruzkultur', 'Klassisk Veracruzkultur', '#8a9a6a', {'en': 'Classic Veracruz culture', 'wikidata': 'Q2379418'}),
    ]),
    'anasazikulturen': ('Ancestral Puebloans', 'Ancestral Puebloans', [
        (['Puebloans - Chaco Regional System', 'Puebloans - Aztec Regional System'], 'anasazikulturen', 'Ancestral Puebloans', '#b0905a',
         {'en': 'Ancestral Puebloans', 'wikidata': 'Q478805'}),
    ]),
    # Täckningsluckor omgång 9 (#2904, 2026-12-05): kvarvarande luckor före 1500 där Wikidata-id:t är staten (eller dynastin som
    # styrde den, som Tughlaqdynastin och Lodhidynastin) och huvudstaden ligger i eller nära Cliopatrias yta (haversine, koordinater ur
    # Wikidata). Klippta med years till källornas år (beslutet 2026-12-05, docs/beslut/2026-12-05-riken-beslut-efter-tackningsomgangarna.md):
    # Singhasari till 1292 (Cliopatria till 1293), Sayyiderna till 1451 (Cliopatria till 1452), Zirider till 1148 (normanderna tog
    # Mahdia; Cliopatria till 1151), Stormähren till källornas 833–907 (Cliopatria 814–910) och Danishmenderna till 1178 (Cliopatria
    # till 1187). Lilla Armenien börjar 1147: huvudstaden Tarsus (1080–1198) ligger cirka 37–67 km utanför Cliopatrias förenklade yta
    # 1099–1146, som Taifan Toledo 1085–1093. Svenska namn är Wikidatas sv-etiketter (docs/ordlista-oversattning.md 9.21). Fälls:
    # Samo's Empire (Q149427 är enligt Wikidata ett hövdingadöme (chiefdom) 631–658 och ett historiskt land först från 658; början
    # 623 är den föredragna), Najahid Dynasty (Q1411866 saknar början och beskrivs som en östafrikansk tronföljd, Wikidata och engelska
    # Wikipedia är oense med Cliopatria om slutet, 1158 mot 1168, och Zabid ligger cirka 36 km utanför den förenklade ytan 1072–1084),
    # Kashmir (Q43100 är ett omstritt territorium, inte en stat), Karkota Dynasty (Q466433, 625–885) och Lohara Dynasty (Q1315339,
    # 1003–1320): kandidater för nästa omgång, eftersom Cliopatrias ytor innehåller Srinagar en del av tiden (Karkota 626–859, Lohara
    # 1056–1151; Lohara 1003–1055 och från 1152 och Utpala Dynasty ligger cirka 39–51 km från Srinagar); den omstridda regionen
    # (docs/omstridda-granser.md) avgörs inte här. Chauhan Dynasty (Q1068371 är klanen), Mahdids (Wikidata 1159–1174, Cliopatria
    # 1169–1506), Jalayirid Sultanate (lydrike i INFLUENCE_NAMES), Burgundian Kingdom (gruppen burgundernas-kungarike finns), Hunnic
    # Empire (samma Wikidata-id, Q45813, som gruppen Hunnerna, men inte samma yta: gruppen visar Cliopatrias Huns 106–425, och Hunnic
    # Empire 426–468, 1,2–1,9 miljoner km² under Attilas tid, visas ingenstans; 469–665 är posten under 200 km². Det är en lucka:
    # kandidat att lägga som en andra del i gruppen Hunnerna eller att nämna i Hunnernas Om kartan, inte gjort nu), Gothia
    # (förgreningssida), Wusun (folk) och Mahan (Q421372 är en förgreningssida).
    'baekje': ('Baekje', 'Baekje', [
        ('Baekje', 'baekje', 'Baekje', '#8a6a9a', {'en': 'Baekje', 'wikidata': 'Q28428'}),
    ]),
    'singhasari': ('Singhasari', 'Singhasari', [
        ('Singhasari', 'singhasari', 'Singhasari', '#9a7a5a', {'en': 'Singhasari', 'wikidata': 'Q2060657', 'years': (1227, 1292)}),
    ]),
    'sayyiderna': ('Sayyiderna', 'Sayyid dynasty', [
        ('Sayyid Dynasty', 'sayyiderna', 'Sayyiderna', '#6a8a5a', {'en': 'Sayyid dynasty', 'wikidata': 'Q1331421', 'years': (1415, 1451)}),
    ]),
    'zirider': ('Zirider', 'Zirid dynasty', [
        ('Zirid dynasty', 'zirider', 'Zirider', '#7a6a4a', {'en': 'Zirid dynasty', 'wikidata': 'Q205718', 'years': (1056, 1148)}),
    ]),
    'stormahren': ('Stormähren', 'Great Moravia', [
        ('Great Moravia', 'stormahren', 'Stormähren', '#6a7a5a', {'en': 'Great Moravia', 'wikidata': 'Q193152', 'years': (833, 907)}),
    ]),
    'danishmenderna': ('Danishmenderna', 'Danishmendids', [
        ('Danishmendids', 'danishmenderna', 'Danishmenderna', '#9a6a5a', {'en': 'Danishmendids', 'wikidata': 'Q846670', 'years': (1094, 1178)}),
    ]),
    'lilla-armenien': ('Lilla Armenien', 'Armenian Kingdom of Cilicia', [
        ('Armenian Kingdom of Cilicia', 'lilla-armenien', 'Lilla Armenien', '#8a5a6a', {'en': 'Armenian Kingdom of Cilicia', 'wikidata': 'Q335088', 'years': (1147, 1374)}),
    ]),
}

# Huvudlandet i utspridda välden (#74): moderlandet ritas med kraftigare kant och en stjärna och får
# rikets namn. Delen tas ur Cliopatria-posterna i 'homeland' (för varje del av riket ovan; en tom lista
# betyder rikets eget område), avgränsat med ett fönster (bbox [väst, syd, öst, nord] eller polygon),
# eftersom moderlandets post ibland också innehåller handelsstationer långt bort.
HOMELANDS = {
    'brittiska-imperiet': {'name': {'sv': 'Storbritannien', 'en': 'Great Britain'}, 'window': (-11, 49.5, 2.2, 61)},
    # R4 (#70): Iberiska halvön med Balearerna, utan Ceuta, Melilla och Kanarieöarna
    'spanska-imperiet': {'name': {'sv': 'Spanien', 'en': 'Spain'}, 'window': (-9.8, 36.0, 4.5, 44.0)},
    'portugisiska-imperiet': {'name': {'sv': 'Portugal', 'en': 'Portugal'}, 'window': (-9.8, 36.8, -6.0, 42.2)},
    'franska-kolonialvaldet': {'name': {'sv': 'Frankrike', 'en': 'France'}, 'window': (-5.5, 41.2, 10, 51.2)},
    'nederlandska-kolonialvaldet': {'name': {'sv': 'Nederländerna', 'en': 'Netherlands'}, 'window': (2.4, 49.4, 7.3, 53.7)},
    'tyska-riket': {'name': {'sv': 'Tyskland', 'en': 'Germany'}, 'window': (5.5, 47, 23, 56)},
    # Japans huvudöar och Ryukyuöarna, utan Korea, Taiwan och Sachalin
    'japanska-imperiet': {'name': {'sv': 'Japan', 'en': 'Japan'}, 'window': [
        (122.5, 23.8), (122.5, 25.5), (128.0, 30.5), (128.3, 32.0), (128.3, 33.6), (128.9, 34.3), (129.6, 34.85),
        (130.2, 35.2), (131.5, 36.5), (139.5, 43.0), (140.5, 45.65), (147, 45.65), (147, 40), (143, 30), (131, 23.8)]},
}


# Riken som Cliopatria delar upp, men som källorna räknar som ett rike (#336). Efter året `after`
# byggs rikets gräns om: rikets egen post i Cliopatria plus de angivna riken (`add`, Cliopatria-namn
# med första och sista år, None = utan gräns), men bara den del av dem som ligger innanför gränsen
# `border` (rikets gräns ett visst år) minus länderna i `outside` (som ingick i Cliopatrias gräns men
# inte i riket). Riken i `remove` klipps bort från det angivna året, även ur rikets egen post.
# Ytan (areaKm2) räknas då fram ur den byggda gränsen.
EXTEND = {
    'tysk-romerska-riket': {
        'polity': '(Holy Roman Empire)',
        'after': 1458,
        # Cliopatria 1453–1458 räknar Ladislaus Postumus länder (också Ungern) och Tyska ordens
        # Preussen till riket. Ungern och ordensstaten/hertigdömet Preussen hörde aldrig till riket.
        'border': ('(Holy Roman Empire)', 1458),
        'outside': [('Kingdom of Hungary', 1459), ('Teutonic Order', 1458)],
        'add': [
            ('(Habsburg Monarchy)', None, None), ('(Kingdom of Bohemia)', None, None),
            ('Kingdom of Hungary', None, None),  # bara Matthias Corvinus erövringar innanför riket
            ('Electorate of Brandenburg', None, None), ('Brandenburg-Prussia', None, None),
            ('Kingdom of Prussia', None, None),
            ('House of Ascania', None, None), ('Electorate of Saxony', None, None), ('Kingdom of Saxony', None, None),
            # Cliopatria räknar Sachsen till Polen–Litauen under personalunionen 1697–1763; bara Sachsen ligger innanför
            ('Polish-Lithuanian Commonwealth', 1697, 1763),
            ('Duchy of Bavaria', None, None), ('Kingdom of Bavaria', None, None),
            ('Electorate of Hanover', None, None), ('Kingdom of Hanover', None, None),
            ('Electorate of Trier', None, None), ('Duchy of Lorraine', None, None),
            ('County of Savoy', None, None), ('House of Savoy', None, None), ('Kingdom of Sardinia', None, None),
            ('Duchy of Milan', None, None), ('Republic of Florence', None, None),
            ('(Spanish Empire)', None, None),  # Burgundiska Nederländerna, Franche-Comté och Milano
            ('(Kalmar Union)', None, None), ('Denmark-Norway', None, None),  # Holstein
            # Svenska Pommern, Wismar och Bremen-Verden (från 1648), och under trettioåriga kriget de delar av riket
            # som Sverige höll (Cliopatria räknar dem till Sverige från 1632)
            ('Swedish Empire', None, None),
            ('Swiss Confederation', None, 1647), ('Union of Utrecht', None, 1647), ('(Dutch Republic)', None, 1647),
            ('Electorate of Hesse', None, None), ('Electorate of Württemberg', None, None),
            ('Electorate of Baden', None, None), ('Electorate of Salzburg', None, None),
            ('Austrian Empire', None, None), ('Kingdom of Württemberg', None, None), ('Grand Duchy of Baden', None, None),
            ('Grand Duchy of Hesse', None, None), ('Grand Duchy of Berg', None, None), ('Duchy of Nassau', None, None),
            ('Duchy of Mecklenburg', None, None), ('Grand Duchy of Würzburg', None, None), ('Saxe-Altenburg', None, None),
            ('Principality of Regensberg', None, None), ('Free City of Lübeck', None, None), ('Duchy of Oldenburg', None, None),
        ],
        'remove': [('Swiss Confederation', 1648), ('(Dutch Republic)', 1648)],
    },
}


# Omstridda gränser i nutid (beslut 2026-11-03, #644, docs/omstridda-granser.md): områden som Cliopatria räknar
# till ett rike men som enligt Sveriges officiella hållning (UD) hör till ett annat. Området (`area`) är antingen
# skillnaden mellan två gränser i Cliopatria (((namn, år), (namn, år))) eller ('ne', [id, ...]): områden ur
# tools/ne-omstridda-omraden.geojson (Natural Earth, public domain, byggd med tools/ne_omstridda.py). Från året
# `from` tas området bort ur grupperna i `remove` och läggs till grupperna i `add`. Ytan (areaKm2) räknas då fram
# ur den nya gränsen.
# Saarområdet 1920–1935 (#1730, #1750): Frankrikes gräns 1931 minus gränsen 1932 i Cliopatria, inom Tysklands gräns i Natural Earth
# Saarområdet är Saarlands nuvarande gräns (Natural Earth admin 1), som ungefär motsvarar det (#1755). Frankrikes gräns 1931 minus
# 1932 i Cliopatria tog förut också med en bit av Pfalz kring Zweibrücken, som låg utanför, men inte Homburg, som låg inom
# (de.wikipedia "Saargebiet" och "Homburg")
SAAR = ('ne', ['saarland'])
# Rutan längs gränsen mellan DDR och Västtyskland (väst, syd, öst, nord), #1750
INNERTYSKA = (9.8, 50.15, 12.3, 54.2)  # syd 50,15 och öst 12,3: hela Thüringens och Bayerns gräns (#1750)
# Rutan längs Oder–Neisse-gränsen, #1750
ODER = (13.7, 50.75, 15.2, 54.45)
# Rutan kring Lindau och Wangen im Allgäu, #1755
LINDAU = (9.3, 47.3, 10.4, 48.0)
# Rutan kring Kaliningradområdet (samma som 'kaliningrad' nedan), #1755
KALININGRAD = (19.4, 54.2, 22.95, 55.4)
# Rutan längs gränsen mellan Frankrike och Tyskland, från Schengen till Basel, och Tysklands och Frankrikes sidor av gränsen i
# den ur Natural Earth (#1755)
FRANSKA_GRANSEN = (6.3, 47.62, 8.4, 49.5)  # utan Luxemburg och Schweiz
# Gränsen vid floden Lauter (#1767): Natural Earth 1:10m lägger gränsen mellan Frankrike och Tyskland cirka 0,8 km för långt
# söderut, så att Wissembourg, Scheibenhard och Lauterbourg hamnar i Tyskland. Ingen källa i repot har en bättre linje där, så
# rättningen är en approximation byggd bara på orternas punkter i Wikidata (CC0, Special:EntityData öppnad 2026-11-26):
#   Frankrike: Wissembourg Q22636 (7,9461 / 49,0375), Scheibenhard Q21473 (8,1369 / 48,9789), Lauterbourg Q22435 (8,1739 / 48,9753)
#   Tyskland:  Schweigen-Rechtenbach Q653244 (7,9561 / 49,0529), Scheibenhardt Q657728 (8,1331 / 48,9831),
#              Neulauterburg Q127699918 (8,1831 / 48,9789), Berg (Pfalz) Q681063 (8,1997 / 48,9831)
# Varje ruta (väst, syd, öst, nord) går 0,015 grader (cirka 1,1 km) väster och öster om de franska orternas punkter, och norrut
# till breddgraden mitt emellan den franska orten och dess tyska granne (Wissembourg–Schweigen 49,045; Scheibenhard–Scheibenhardt
# 48,981; Lauterbourg–Neulauterburg 48,977). Rutan vid Lauterbourg slutar i öster vid Natural Earths gränspunkt vid Rhen (8,189).
# Rutornas kanter är alltså valda, inte uppmätta: den nya linjen ligger mellan orternas mittpunkter men följer inte floden, och kan
# ligga några hundra meter fel. Mellan Wissembourg och Scheibenhard (Schleithal, Salmbach och Niederlauterbach ligger redan i
# Frankrike i Natural Earth) och söder om Lauterbourg följer gränsen Natural Earth som förut. Tysklands mark i Natural Earth inom
# rutorna räknas till Frankrike de år gränsen följer Natural Earth (1920–1939 och från 1950), inte 1940–1949
LAUTER_RUTOR = [(7.931, 49.0, 7.961, 49.045), (8.122, 48.96, 8.155, 48.981), (8.155, 48.96, 8.189, 48.977)]
LAUTER = ('snitt', ('ne', ['tyskland']), ('rutor', LAUTER_RUTOR))
# Frankrike i Natural Earth med remsan vid Lauter, för reglerna som klipper Frankrike ur Tyskland (#1767)
FRANKRIKE_LAUTER = ('union', ('ne', ['frankrike-ne']), LAUTER)
# Rutan längs gränsen mellan Tjeckoslovakien och Tyskland (Bayern och Sachsen), #1755
TJECKISKA_GRANSEN = (11.9, 48.5, 15.1, 51.1)
# Rutorna vid Bodensee och Hochrhein (Basel, Schaffhausen, Konstanz, Vorarlberg) och längs gränsen mellan Österrike och Tyskland
# från Allgäu till Passau (#1771). Gränserna mellan Tyskland, Schweiz och Österrike har i stort sett inte ändrats sedan 1919 (en.wikipedia
# "Germany–Switzerland border", "Austria–Switzerland border" och "Austria–Germany border"), så där följer de Natural Earth från
# 1919: Cliopatrias och förenklingens gränser lägger annars Bregenz i Tyskland, Kreuzlingen i Västtyskland och Basel utan stat.
# Natural Earth 1:10m avviker upp till cirka 1 km längs Rhen och Bodensee (Konstanz, Petershausen och Bad Säckingen ritas i Schweiz);
# det godtas och står i Om kartan, eftersom en egen skiljelinje vore påhittad
HOCHRHEIN = (7.5, 47.2, 10.5, 47.85)
ALPGRANSEN = (10.5, 47.25, 14.0, 48.8)
ALP = ('rutor', [HOCHRHEIN, ALPGRANSEN])
# Kaliningradområdet och Ermland-Masuriens gräns mot det (samma som 'kaliningrad-polen'), #1771
ERMLAND = (19.4, 54.0, 22.95, 55.4)
# Natural Earth 1:10m lägger gränsen mellan Polen och Kaliningradområdet 3–4 km för långt norrut (Bagrationovsk och
# Zjeleznodorozjnyj hamnar i Polen), och Litauens gräns något för långt söderut (geografen, #1771). Polens och Litauens sidor
# är därför Natural Earth minus Ryska federationens gräns i Cliopatria 2000, så att den ryska gränsen inte flyttas; remsan
# som Natural Earth räknar till Polen eller Litauen men Cliopatria till Ryssland läggs till Sovjetunionen och Ryssland
RYSKA_CLIO = ('clio', 'Russian Federation', 2000)
POLEN_ERMLAND = ('skillnad', ('snitt', ('ne', ['polen-ne']), ('rutor', [ERMLAND])), RYSKA_CLIO)
REMSA_PL = ('snitt', ('snitt', ('ne', ['polen-ne']), ('rutor', [ERMLAND])), RYSKA_CLIO)
LITAUEN_UTAN_RU = ('ne', ['litauen-ne'])
# Jura och Sundgau: Frankrikes gräns mot Schweiz från Genève till Basel
JURA = (5.9, 46.1, 7.6, 47.65)
# Frankrikes sida i rutan JURA 1940–1944 (#1781), delad som i Cliopatria mellan Nazityskland, Vichyregimen (1940–1942) och
# Kungariket Italien (1943); den fransk mark som Cliopatria räknar till Schweiz går till den innehavare den gränsar mest mot
JURA_FR = ('snitt', ('ne', ['frankrike-ne']), ('rutor', [JURA]))
JURA_NAZI, JURA_VICHY, JURA_ITALIEN = ['Nazi Germany'], ['Vichy France', '(Vichy France)'], ['Kingdom of Italy']
# Västra Allgäu 1945–1949 (#1781): Bayerns mark i rutan delas mellan den franska och den amerikanska zonen längs Cliopatrias egen
# linje (zone_part). Bara Cliopatrias franska del kring Lindau (LINDAU_PUNKT) räknas som fransk
ALLGAU = (9.5, 47.25, 10.5, 48.1)
ALLGAU_BY = ('snitt', ('snitt', ('ne', ['tyskland']), ('ne', ['vasttyska-granslander'])), ('rutor', [ALLGAU]))
LINDAU_PUNKT = (9.684, 47.546)  # Lindau, Q153969
# Utan remsan vid Lauter, som räknas till Frankrike (#1767)
TYSKA_SIDAN = ('skillnad', ('snitt', ('ne', ['tyskland']), ('rutor', [FRANSKA_GRANSEN])), LAUTER)
# Rhenlandet 1920–1929 (#1766, beslut 2026-11-20): Weimarrepublikens egen gräns i Cliopatria 1930 (efter ockupationen) väster
# om 9 grader öst, där Cliopatria ritar zonerna och brohuvudena som Frankrike, Belgien, Storbritannien och USA. Utan det som
# Natural Earth räknar till Nederländerna, Frankrike och Schweiz, utan Saarområdet och utan Cliopatrias Luxemburg, så att
# Cliopatrias överlapp mot grannarna (Venlo, Luxemburgs gräns) inte ritas in i Tyskland de åren
RHENLANDET_RUTA = (5.8, 47.5, 9.0, 52.2)
RHENLANDET = ('skillnad', ('snitt', ('clio', 'Weimar Republic', 1930), ('rutor', [RHENLANDET_RUTA])),
              ('union', ('ne', ['nederlanderna-ne', 'frankrike-ne', 'schweiz-ne', 'saarland']), ('clio', 'Luxembourg', 1925), LAUTER))
# Med remsan vid Lauter (#1767)
FRANSKA_SIDAN = ('union', ('snitt', ('ne', ['frankrike-ne']), ('rutor', [FRANSKA_GRANSEN])), LAUTER)
# Tysklands sida av gränsen mot Nederländerna 1950–1962 enligt Förbundsrepublikens gräns i Cliopatria 1955 (utan Selfkant och
# Elten), utan det som ligger i Nederländerna i Natural Earth (Gangelt, #1755)
BRD_MOT_NEDERLANDERNA = ('snitt', ('skillnad', ('clio', 'Federal Republic of Germany', 1955), ('ne', ['nederlanderna-ne'])),
                         ('snitt', ('ne', ['tyskland']), ('rutor', [(5.85, 50.75, 7.3, 53.7)])))

# Rutorna längs gränsen mellan Sudan och Sydsudan i Cliopatria 2014, från trepunkten vid Centralafrikanska republiken (24,149 grader
# öst) till den vid Etiopien (34,033 grader öst; gränsen når 34,05 strax norr om den). Rutorna slutar vid trepunkterna, så att Sudans och Sydsudans
# ogenomskurna gränser inte läggs över grannarnas förenklade gränser (geografen, #1534). Den korta biten öster om 34,033 grader följer förenklingen
SUDANGRANSEN = [(24.15, 8.3, 25.2, 10.6), (25.2, 8.9, 32.2, 10.9), (32.2, 9.2, 34.033, 12.4)]

# Rutorna längs gränsen mellan Sydkorea och Nordkorea (#1500): 38:e breddgraden 1948–1952 och stilleståndslinjen från 1953
# (Cliopatrias gränser 1950 och 1960; 1960 är samma som 2024). Rutorna täcker halvön från Västkoreanska viken till Japanska havet
KOREA38 = [(124.5, 37.6, 129.0, 38.5)]
KOREAGRANSEN = [(124.5, 37.5, 129.0, 38.8)]
# Rutan runt Cliopatrias USA-del över södra Vietnam 1967–2005 (#2151, 103,8–109,5 grader öst, 8,5–17,3 nord); inget annat av
# USA ligger i den
VIETNAM_USA = (103.0, 8.0, 110.5, 17.6)

# Hainan (#1499): rutan runt ön. I Cliopatria når Hainan 20,151 grader nord och fastlandet (Leizhouhalvön) börjar vid 20,215,
# så rutan som Folkrepublikens ö hämtas ur slutar vid 20,18 och når inte fastlandet. Rutan som ön klipps ur Taiwan med slutar
# vid 20,25, eftersom Taiwans förenklade gräns är avrundad till 0,1 grad (20,2); Taiwan har inget annat i den rutan
HAINAN = (108.4, 18.0, 111.3, 20.18)
HAINAN_TAIWAN = (108.4, 18.0, 111.3, 20.25)
# Zhoushan (#1499): rutan runt Zhoushanön (Dinghai). Taiwan har bara ön i rutan; Folkrepubliken får ön ur Republiken Kinas gräns
# 1950 i Cliopatria (samma som Folkrepubliken 1953), som inte har något fastland, så rutan behöver inte undvika Ningbos kust
ZHOUSHAN = (121.95, 29.95, 122.35, 30.25)
# Kustdelarna vid Xiangshan och Xiapu (#1797): rutorna runt Taiwans förenklade delar på fastlandet i Zhejiang (121,7–122,0 Ö,
# 29,2–29,7 N) och Fujian (119,8–120,2 Ö, 26,5–26,8 N). Taiwan har inget annat i rutorna, och de når inte Zhoushanrutan
XIANGSHAN = (121.65, 29.15, 122.05, 29.75)
XIAPU = (119.75, 26.45, 120.25, 26.85)
# Kaohsiung (#1797): rutan runt Kaohsiung, där Taiwans land i Natural Earth (TWN) ligger väster om Taiwans förenklade kust
# (120,23–120,39 Ö, 22,48–22,74 N). Längs rutans kanter ligger Natural Earths land inne i den förenklade gränsen, så ingen kant syns
KAOHSIUNG = (120.15, 22.33, 120.55, 22.85)
# Pool Malebo (#1707): de två Kongos sidor av floden i Natural Earth, i rutan (14,6–15,9 Ö, 4,8–3,8 S) som tools/ne_omstridda.py
# klipper ut. Brazzavillesidan räknas utan det som också ligger på Kinshasasidan (avrundningen ger en remsa på cirka 0,06 km²)
KINSHASA_SIDAN = ('ne', ['kongo-kinshasa-ne'])
BRAZZAVILLE_SIDAN = ('skillnad', ('ne', ['kongo-brazzaville-ne']), ('ne', ['kongo-kinshasa-ne']))
# Newfoundland och Labrador (#1707): rutan runt provinsen, för Brittiska imperiets delar där från 1949
NEWFOUNDLAND = (-68.0, 46.4, -52.0, 61.0)
# Östeuropa 1945–1946 (#1469): från Bayerns östra spets (Passau, 13,5 grader öst) till Svarta havet och från Grekland till
# Tjeckoslovakiens sydgräns, men inte norrut till den sovjetiska zonen i Tyskland eller Polen
SOVJET_VAST = [(13.8, 40.5, 30.5, 49.6)]
# Rumäniens gräns mot Sovjetunionen (Bukovina, Prut och Donaudeltat), söder om Ungern och norr om Dobrudja
RUMANIEN_OST = [(24.0, 45.2, 30.0, 48.4)]
# Österrike med en marginal på 0,05 grader (9,53–17,16 grader öst, 46,37–49,02 nord)
OSTERRIKE_RUTA = (9.48, 46.32, 17.21, 49.07)

DISPUTED = {
    # Krim och Sevastopol: Cliopatria räknar halvön till Ryssland från 2014 och till Ukraina bara till och med 2023.
    # Sverige erkänner inte annekteringen (UD, uttalande 30 september 2022), så halvön ritas som Ukraina.
    'krim': {'area': (('Ukraine', 2013), ('Ukraine', 2024)), 'from': 2014,
             'remove': ['ryska-federationen'], 'add': ['ukraina']},
    # Västbanken med Östra Jerusalem, Gaza och Golanhöjderna: Cliopatria räknar dem till Israel från 1967. Enligt UD
    # (Handel med Israel och Palestina) är de ockuperade och ingår inte i Israel inom 1967 års gränser.
    'ockuperat-1967': {'area': ('ne', ['vastbanken', 'ostra-jerusalem', 'gaza', 'golan']), 'from': 1967,
                       'remove': ['israel'], 'add': []},
    # Staten Palestina, som Sverige erkände 30 oktober 2014 (UD, Palestina): Västbanken med Östra Jerusalem och Gaza
    'palestina': {'area': ('ne', ['vastbanken', 'ostra-jerusalem', 'gaza']), 'from': 2014,
                  'remove': [], 'add': ['palestina']},
    # Nagorno-Karabach (Rikards beslut 2026-11-06): omstritt till och med 2022, Azerbajdzjan från 2023, då UD skriver
    # att Azerbajdzjan återupprättade kontrollen. Cliopatria räknar området och omkringliggande områden till Armenien;
    # det omstridda området är den del av Cliopatrias Armenien som ligger inom Azerbajdzjans gräns i Natural Earth
    'karabach-armenien': {'area': ('ne-snitt', 'azerbajdzjan', ('Republic of Armenia', 2000)), 'from': 1992,
                          'remove': ['armenien'], 'add': []},
    'karabach-azerbajdzjan': {'area': ('ne-snitt', 'azerbajdzjan', ('Republic of Armenia', 2000)), 'from': 2023,
                              'remove': [], 'add': ['azerbajdzjan']},
    # Abchazien och Sydossetien ritas som Georgien (Rikards beslut; UD: Sverige stöder Georgiens territoriella integritet)
    'abchazien-sydossetien': {'area': ('ne', ['abchazien', 'sydossetien']), 'from': 1992,
                              'remove': [], 'add': ['georgien']},
    # Transnistrien ritas som Moldavien (Rikards beslut; UD beskriver Transnistrien som en region i Moldavien)
    'transnistrien': {'area': ('ne', ['transnistrien']), 'from': 1992, 'remove': [], 'add': ['moldavien']},
    # Norra Cypern ritas som Cypern (Rikards beslut; UD: Sverige erkänner inte Norra Cypern, FN:s resolution 541/1983).
    # Cliopatria har hela ön som Republiken Cypern till och med 1975 och Norra Cypern som egen stat från 1976; området är
    # Cyperns gräns 1970 minus gränsen 2000
    'norra-cypern': {'area': (('Republic of Cyprus', 1970), ('Republic of Cyprus', 2000)), 'from': 1976,
                     'remove': [], 'add': ['cypern']},
    # Östtimor: Sverige erkände aldrig Indonesiens ockupation 1975 (UD, Östtimor), och landet blev självständigt
    # 20 maj 2002 efter FN:s förvaltning från oktober 1999 (FN, UNTAET). Cliopatria räknar området till Indonesien
    # 1976–2005; det är Indonesiens gräns 2005 minus gränsen 2006. Det räknas inte till Indonesien och visas utan
    # stat 1976–2001 (som Golanhöjderna), och som Östtimor från 2002
    'osttimor-indonesien': {'area': (('Republic of Indonesia', 2005), ('Republic of Indonesia', 2006)), 'from': 1976,
                            'remove': ['indonesien'], 'add': []},
    'osttimor': {'area': (('Republic of Indonesia', 2005), ('Republic of Indonesia', 2006)), 'from': 2002,
                 'remove': [], 'add': ['osttimor']},
    # Ockupation och inbördeskrig (#1332, docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md): den internationellt
    # erkända staten ritas, med sin egen gräns i Cliopatria (fill i GROUPS), och klipps här bort ur den makt som
    # Cliopatria ritar i stället. Området är statens gräns ett visst år ('clio', namn, år), och `to` är sista året.
    # Tjeckoslovakien 1969–1991: Cliopatria räknar landet till Sovjetunionen 1969–1990 och till båda 1991
    'tjeckoslovakien-sovjet': {'area': ('clio', 'Czechoslovakia', 1968), 'from': 1969, 'to': 1991,
                               'remove': ['sovjetunionen'], 'add': []},
    # Afghanistan 1979–1989: Cliopatria räknar delar av landet till Sovjetunionen
    'afghanistan-sovjet': {'area': ('clio', 'Republic of Afghanistan', 1978), 'from': 1979, 'to': 1989,
                           'remove': ['sovjetunionen'], 'add': []},
    # Irak från 2006: Cliopatria räknar landet till USA 2006–2023 (från 2014 samtidigt med Irak)
    'irak-usa': {'area': ('clio', 'Iraqi Republic', 2005), 'from': 2006, 'remove': ['usa'], 'add': []},
    # Sydkorea 1948–1966 (#1500): Cliopatrias USA-post 1947–1966 omfattar Koreahalvön söder om 38:e breddgraden och Jeju,
    # samtidigt som Republic of Korea finns från 1948. Den amerikanska militärregeringen (USAMGIK) styrde södra Korea från
    # 9 september 1945 till 15 augusti 1948, då Republiken Korea bildades (wp-usamgik, wp-south-korea). USA ritas därför
    # över Korea bara 1946–1947 och klipps bort från 1948. Rutorna täcker USA:s del på fastlandet (124,9–129,7 grader öst,
    # 34,3–38,1 nord) och Jeju, men inte Tsushima (söder om 34,6 grader och öster om 129,0) eller Kyushu
    'sydkorea-usa': {'area': ('rutor', [(124.5, 34.2, 129.0, 38.3), (128.0, 34.6, 129.9, 38.3), (125.9, 33.0, 127.2, 33.75)]),
                     'from': 1948, 'to': 1966, 'strict': True, 'efter': True, 'remove': ['usa'], 'add': []},
    # Södra Vietnam 1967–2005 (#2151): Cliopatrias USA-post 1967–2005 har en del på cirka 14 kvadratgrader över södra
    # Vietnam (103,8–109,5 grader öst, 8,5–17,3 nord, nästan exakt Republic of Vietnam 1973), med Saigon och Pleiku.
    # Sydvietnam var en egen, erkänd stat 1955–1975, och USA:s styrkor lämnade landet i slutet av mars 1973
    # (wp-south-vietnam); landet enades med Nordvietnam 1976 (wp-vietnam-war). USA klipps bort där alla de åren, också
    # efter förenklingen. 1967–1972 har Cliopatria ingen Republic of Vietnam, och dess gräns 1966 och 1973 skiljer sig
    # med cirka 6,5 procent av ytan, så ingen fill är tillåten (beslutet 2026-11-13, punkt 2): området visas utan stat
    # de åren. 1973–1975 är det Sydvietnam och från 1976 Vietnam, med Cliopatrias egna gränser. Ytan räknas utan området
    'vietnam-usa': {'area': ('rutor', [VIETNAM_USA]), 'from': 1967, 'to': 2005, 'strict': True, 'efter': True, 'yta': True,
                    'remove': ['usa'], 'add': []},
    # Hainan från 1950 (#1499): Cliopatrias Republic of China 1950–2023 (Taiwan hos oss) omfattar Hainan, och People's Republic
    # of China har ön först från 1953, så ön ritades som Taiwan 1950–2023 och dessutom som Kina 1953–2023. Folkrepubliken
    # intog ön i april 1950 och hade hela ön 1 maj (wp-hainan-battle: landstigning 16 april; wp-hainan nämner också 10 april), och
    # Nationalisternas nederlag på Hainan rapporterades från Taipei 27 april 1950 (frus-1950-hainan). Ön tas ur Taiwan från 1950
    # och läggs till Folkrepubliken med Cliopatrias egen gräns för ön (Folkrepubliken 1953, samma som Republiken Kina 1950), efter
    # förenklingen. Med yta räknas ytan (areaKm2) med ändringen, eftersom ön är nästan halva Taiwans yta i Cliopatria
    'hainan-taiwan': {'area': ('rutor', [HAINAN_TAIWAN]), 'from': 1950, 'strict': True, 'efter': True, 'yta': True,
                      'remove': ['taiwan'], 'add': []},
    # Folkrepublikens förenklade ö (från 1953) tas först bort, så att ön har samma gräns alla år från 1950: bara delar som ligger
    # helt i rutan (parts), så att fastlandets förenklade gräns inte skärs om (utan yta, eftersom ön redan ingår i ytan från 1953)
    'hainan-kina-forenklad': {'area': ('rutor', [HAINAN_TAIWAN]), 'parts': True,
                              'from': 1950, 'strict': True, 'efter': True, 'remove': ['kina'], 'add': []},
    'hainan-kina': {'area': ('snitt', ('clio', "People's Republic of China", 1953), ('rutor', [HAINAN])), 'from': 1950,
                    'strict': True, 'efter': True, 'yta': True, 'remove': [], 'add': ['kina']},
    # Zhoushanöarna från 1950 (#1499): Folkrepubliken tog Zhoushan 17 maj 1950 (wp-zhoushan-islands), men Cliopatria räknar
    # Zhoushanön till Republic of China 1950–2023 och till People's Republic of China först från 1953. Ön tas ur Taiwan och läggs
    # till Folkrepubliken från 1950 med Cliopatrias gräns (Republiken Kina 1950 i rutan). Folkrepublikens förenklade gräns har inte
    # ön (den är mindre än MIN_AREA för Kina), så inget behöver tas bort först
    'zhoushan-taiwan': {'area': ('rutor', [ZHOUSHAN]), 'from': 1950, 'strict': True, 'efter': True, 'yta': True,
                        'remove': ['taiwan'], 'add': []},
    'zhoushan-kina': {'area': ('snitt', ('clio', 'Republic of China', 1950), ('rutor', [ZHOUSHAN])), 'from': 1950,
                      'strict': True, 'efter': True, 'yta': True, 'remove': [], 'add': ['kina']},
    # Fastlandet vid Xiangshan (Zhejiang) och Xiapu (Fujian) från 1950 (#1797): Cliopatria räknar två delar av fastlandets kust till
    # Republic of China 1950–2023 (Xiangshans huvudort ligger i den ena, wp-xiangshan-county), och People's Republic of China har
    # dem först från 1953. I december 1949 hade kommunisterna hela Kinas fastland utom Hainan och Tibet (wp-retreat-roc-taiwan).
    # Taiwans förenklade delar tas bort, och samma förenklade delar (Republiken Kina 1950, förenklad som kartan, bara delar som
    # ligger helt i rutan) läggs till Folkrepubliken från 1950, så att inget nytt tomt fält uppstår och ingen gräns följer rutans
    # kant. dec: bara delarna som
    # rutan når räknas om, och resten av gränserna är som förut
    **{f'{_namn}-taiwan': {'area': ('rutor', [_ruta]), 'from': 1950, 'strict': True, 'efter': True, 'yta': True, 'dec': 5,
                           'remove': ['taiwan'], 'add': []} for _namn, _ruta in (('xiangshan', XIANGSHAN), ('xiapu', XIAPU))},
    # Utan to: Kina 2024 får också delarna, fast Cliopatrias Republiken Kina 2024 inte har dem. Med to 2023 delas Kinas period
    # 1953–2024 vid 2024, och den nya perioden 2024 förenklas för sig ur Cliopatria 2024 och skiljer sig långt utanför rutorna
    # (cirka 1,1 grad² nytt tomt land vid kusten), så delarna får gälla alla år från 1950 (docs/omstridda-granser.md)
    **{f'{_namn}-kina': {'area': ('hela-delar', ('forenklad', 'Republic of China', 1950), ('rutor', [_ruta])), 'from': 1950,
                         'strict': True, 'efter': True, 'yta': True, 'dec': 5, 'remove': [], 'add': ['kina']}
       for _namn, _ruta in (('xiangshan', XIANGSHAN), ('xiapu', XIAPU))},
    # Kaohsiung (#1797): Cliopatria har staden i Republiken Kina, men den förenklade kusten lade den cirka 1 km utanför. I rutan
    # läggs Taiwans land ur Natural Earth (TWN, tools/ne_omstridda.py) till efter förenklingen, så att bara land läggs till;
    # Cliopatrias kust där ligger upp till cirka 11 km ute i sundet (geografen). Utanför rutan är gränsen som förut
    'kaohsiung-taiwan': {'area': ('ne', ['taiwan-kaohsiung-ne']), 'from': 1950,
                         'strict': True, 'efter': True, 'dec': 5, 'remove': [], 'add': ['taiwan']},
    # Västberlin och Östberlin 1949–1990 (#1731, beslut 2026-11-15-vastberlin-grans.md). Cliopatrias hål i DDR för Västberlin
    # stämmer bara ungefär (det täcker delar av Östberlin, och södra Västberlin ligger i DDR) och saknas 1973–1975.
    # Västberlin är i stället gränsen ur "Verlauf der Berliner Mauer, 1989" (tools/vastberlin.geojson, byggd med
    # tools/vastberlin.py), som klipps ur DDR, och Östberlin (hela Berlin i Natural Earth admin 1 minus Västberlin) läggs till DDR
    'ostberlin-ddr': {'area': ('skillnad', ('ne', ['berlin']), ('geojson', 'tools/vastberlin.geojson')), 'from': 1949,
                      'to': 1990, 'strict': True, 'remove': [], 'add': ['osttyskland']},
    'vastberlin-ddr': {'area': ('geojson', 'tools/vastberlin.geojson'), 'from': 1949, 'to': 1990, 'strict': True,
                       'remove': ['osttyskland'], 'add': []},
    # Femte republiken: Cliopatria räknar en bit av Västberlin (den franska sektorn) till Frankrike 1958–2023. Den syns med
    # den finare förenklingen ovan och tas bort
    'frankrike-berlin': {'area': ('rutor', [(13.0, 52.3, 13.8, 52.8)]), 'parts': True,
                         'from': 1958, 'remove': ['frankrike'], 'add': []},
    # Cliopatria räknar också en bit vid Wangen im Allgäu (den franska zonens Lindau, som kom tillbaka till Bayern 1955)
    # till Frankrike 1950–2023; i Femte republiken tas den bort
    'frankrike-lindau': {'area': ('rutor', [(9.3, 47.3, 10.4, 48.0)]), 'parts': True,
                         'from': 1958, 'remove': ['frankrike'], 'add': []},
    # Tyskland 1920–1990, fortsättning (#1730). Saarområdet styrdes av Nationernas förbund 1920 till 1 mars 1935
    # (en.wikipedia "Territory of the Saar Basin"); Cliopatria räknar det till Frankrike till och med 1931 och till
    # Weimarrepubliken 1932–1935. Det visas utan stat 1920–1934. Området är Frankrikes gräns 1931 minus gränsen 1932.
    # strict: förenklingen av Frankrike (0,3 grader) buktar annars in över Saarbrücken, också 1935–1939
    # Området klipps mot Tysklands gräns i Natural Earth, annars räknas också en bit av Lorraine (Forbach) dit (#1750)
    'saar-nf': {'area': SAAR, 'from': 1920, 'to': 1934,
                'strict': True, 'remove': ['weimarrepubliken', 'nazityskland'], 'add': []},
    'saar-frankrike': {'area': SAAR, 'from': 1920,
                       'to': 1939, 'strict': True, 'remove': ['franska-kolonialvaldet'], 'add': []},
    # Saarprotektoratet (#2157): ett franskt protektorat med egen regering och ett omstritt område, som blev en del av Västtyskland
    # 1 januari 1957 (en.wikipedia "Saar Protectorate", öppnad 2026-11-22). Sidan anger början olika: inledningen säger att
    # området gjordes till protektorat 1946, historiedelen 16 februari 1946 (märkt [citation needed]) och faktarutan 17 december
    # 1947 (livslängd 1947–1956). Cliopatria räknar området till Fjärde republiken till och med 1957 och till Förbundsrepubliken
    # från 1958. Det räknas inte till Frankrike 1947–1957 och visas utan stat 1947–1956, som Saarområdet 1920–1934. 1946 hör det
    # till den franska ockupationszonen, som Cliopatria ritar som Frankrike. Västtysklands förenklade gräns täcker Homburg
    # 1950–1956, så Saarland klipps också ur Västtyskland de åren. 1957 visas det som Västtyskland enligt Wikipedia: Cliopatrias
    # Förbundsrepublik 1958 skiljer sig 0,27 procent från gränsen 1957 med Saarland (Natural Earth), under halva procenten i
    # beslutet 2026-11-13. Allt klipps eller läggs till bara efter förenklingen (efter och dec), annars hamnar Forbach i Lorraine
    # utanför Frankrike
    'saar-protektoratet': {'area': SAAR, 'from': 1947, 'to': 1957, 'strict': True, 'efter': True, 'dec': 3,
                           'remove': ['franska-kolonialvaldet'], 'add': []},
    'saar-protektoratet-brd': {'area': SAAR, 'from': 1950, 'to': 1956, 'strict': True, 'efter': True, 'dec': 3,
                               'remove': ['vasttyskland'], 'add': []},
    'saar-brd-1957': {'area': SAAR, 'from': 1957, 'to': 1957, 'strict': True, 'efter': True, 'dec': 3,
                      'remove': [], 'add': ['vasttyskland']},
    # Forbach i Lorraine från 1958 (#2199): Cliopatria räknar en bit av Moselle med Forbach till Förbundsrepubliken 1958–1989, och
    # Femte republikens gräns slutar där cirka 0,035 grader från Forbach. Gränsen mellan Frankrike och Tyskland är dagens efter att
    # Saar blev tyskt 1957, så Frankrikes gräns i Natural Earth klipps ur Västtyskland och Tyskland, och Frankrikes sida av gränsen
    # läggs till Frankrike, som 1920–1939 (#1750, #1755). Bara efter förenklingen, som för Saar
    'frankrike-brd': {'area': FRANKRIKE_LAUTER, 'from': 1958, 'to': 1990, 'strict': True, 'efter': True,
                      'remove': ['vasttyskland'], 'add': []},
    'frankrike-tyskland': {'area': FRANKRIKE_LAUTER, 'from': 1991, 'strict': True, 'efter': True,
                           'remove': ['tyskland'], 'add': []},
    'gransen-frankrike-1958': {'area': FRANSKA_SIDAN, 'from': 1958, 'strict': True, 'efter': True,
                               'remove': [], 'add': ['frankrike']},
    # Lauter 1950–1957 (#1767): Cliopatria räknar remsan vid Lauter (LAUTER) till Förbundsrepubliken från 1950 och Fjärde
    # republiken har Frankrike till och med 1957. Remsan klipps ur Västtyskland och läggs till Fjärde republiken, bara efter
    # förenklingen; från 1958 sköts den av frankrike-brd, frankrike-tyskland och gransen-frankrike-1958
    'lauter-brd-1950': {'area': LAUTER, 'from': 1950, 'to': 1957, 'strict': True, 'efter': True,
                        'remove': ['vasttyskland'], 'add': []},
    'lauter-frankrike-1950': {'area': LAUTER, 'from': 1950, 'to': 1957, 'strict': True, 'efter': True,
                              'remove': [], 'add': ['franska-kolonialvaldet']},
    # Kehl: Cliopatria räknar staden till Förbundsrepubliken från 1950 och till Fjärde republiken till och med 1949
    # (en.wikipedia "Kehl": frigiven i 42 delar 29 juli 1949–8 april 1953). Fjärde republiken har sin gräns från 1949
    # också 1950–1957 efter sammanslagningen och förenklingen; Västtysklands gräns klipps bort ur den från 1950
    'kehl': {'area': ('clio', 'Federal Republic of Germany', 1950), 'from': 1950, 'to': 1957, 'strict': True,
             'remove': ['franska-kolonialvaldet'], 'add': []},
    # Selfkant och Elten: annekterade av Nederländerna 23 april 1949 och tillbaka till Västtyskland 1 augusti 1963
    # (en.wikipedia "Dutch annexation of German territory after the Second World War"). Cliopatria räknar dem till
    # Nederländerna alla år. Området är den del av Cliopatrias Nederländerna som ligger inom Tysklands gräns i Natural
    # Earth (utan Duivelsberg, som är kvar i Nederländerna)
    # Hela Tysklands sida av gränsen mot Nederländerna läggs till (rutan längs gränsen), så att inga tomma fält blir kvar där
    # Nederländernas förenklade gräns har klippts bort (Gangelt, #1750)
    'selfkant-elten': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [(5.85, 50.75, 7.3, 53.7)])), 'from': 1963, 'strict': True,
                       'remove': [], 'add': ['vasttyskland', 'tyskland']},
    # Ur Nederländerna klipps hela Tysklands gräns i Natural Earth, så att den förenklade gränsen inte buktar in igen
    'selfkant-elten-nl': {'area': ('ne', ['tyskland']), 'from': 1963, 'strict': True, 'remove': ['nederlanderna'], 'add': []},
    # Ratzeburg: Cliopatrias gräns mellan DDR och Västtyskland är grov, och Ratzeburg i Schleswig-Holstein ligger i DDR.
    # Västtysklands delstater längs gränsen (Natural Earth admin 1) klipps ur DDR, och den del av DDR som ligger i dem
    # läggs till Västtyskland
    'granslander-ddr': {'area': ('ne', ['vasttyska-granslander']), 'from': 1949, 'to': 1990, 'strict': True,
                        'remove': ['osttyskland'], 'add': []},
    'granslander-brd': {'area': ('snitt', ('ne', ['vasttyska-granslander']), ('rutor', [INNERTYSKA])), 'from': 1950,
                        'to': 1990, 'strict': True, 'remove': [], 'add': ['vasttyskland']},
    # Och från andra hållet (#1750): DDR:s delstater klipps ur Västtyskland och läggs till DDR inom en ruta längs gränsen
    # (Mödlareuth, Amt Neuhaus och Hirschberg låg i DDR). Rutan når inte Polen, Tjeckoslovakien eller Berlin
    'ostlander-brd': {'area': ('ne', ['osttyska-lander']), 'from': 1950, 'to': 1990, 'strict': True,
                      'remove': ['vasttyskland'], 'add': []},
    'ostlander-ddr': {'area': ('snitt', ('ne', ['osttyska-lander']), ('rutor', [INNERTYSKA])), 'from': 1949, 'to': 1990,
                      'strict': True, 'remove': [], 'add': ['osttyskland']},
    # Samma gräns för den sovjetiska zonen 1945–1948, som Cliopatria ritar som en del av Sovjetunionen (Ratzeburg låg i
    # den brittiska zonen, Mödlareuth och Hirschberg i den sovjetiska)
    'granslander-sovjetzon': {'area': ('ne', ['vasttyska-granslander']), 'from': 1945, 'to': 1948, 'strict': True,
                              'remove': ['sovjetunionen'], 'add': []},
    'ostlander-sovjetzon': {'area': ('snitt', ('ne', ['osttyska-lander']), ('rutor', [INNERTYSKA])), 'from': 1945, 'to': 1948,
                            'strict': True, 'remove': [], 'add': ['sovjetunionen']},
    # Polen 1945–1952 (#1332, docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md): Cliopatria saknar Polen och räknar
    # landet till Sovjetunionen. Polen visas med sin gräns 1953 (fill i GROUPS), och den klipps bort ur Sovjetunionen
    'polen-sovjet': {'area': ('skillnad', ('clio', 'Republic of Poland', 1953), ('ne', ['tyskland'])), 'from': 1945, 'to': 1952,
                     'strict': True,
                     'remove': ['sovjetunionen'], 'add': []},
    # Östeuropa 1945–1946 (#1469, samma beslut): Cliopatria räknar Tjeckoslovakien, Ungern, Rumänien och Bulgarien till Sovjetunionen.
    # De ritas med sina egna gränser 1947 (Bulgarien 1948; fill i GROUPS), som klipps bort ur Sovjetunionen efter förenklingen.
    # Länderna fanns som stater, och Ungern, Rumänien och Bulgarien stod under allierade kontrollkommissioner med sovjetiskt
    # ordförandeskap tills fredsfördragen i Paris 10 februari 1947 (wp-allied-control-commission, wp-paris-peace-treaties-1947)
    'osteuropa-sovjet': {'area': ('clio-union', [('Czechoslovakia', 1947), ('Hungary', 1947), ('Kingdom of Romania', 1947),
                                                 ("People's Republic of Bulgaria", 1948)]),
                         'from': 1945, 'to': 1946, 'strict': True, 'efter': True, 'remove': ['sovjetunionen'], 'add': []},
    # Sovjetunionens förenklade gräns (0,3 grader) gick 1945–1946 också ut över Jugoslavien, Grekland, Turkiet och Svarta havet, och
    # efter klippningen blev de remsorna kvar. I rutan SOVJET_VAST klipps därför allt utom Sovjetunionens egen gräns 1947 i Cliopatria
    # bort de åren, efter förenklingen. Rutan når inte den sovjetiska zonen i Tyskland (norr om 49,6 grader och väster om 14,9)
    'osteuropa-sovjet-rester': {'area': ('skillnad', ('rutor', SOVJET_VAST), ('clio', 'Union of Soviet Socialist Republics', 1947)),
                                'from': 1945, 'to': 1946, 'strict': True, 'efter': True, 'remove': ['sovjetunionen'], 'add': []},
    # Rumäniens förenklade gräns (0,2 grader) når inte fram till gränsen mot Sovjetunionen i norr och öster (vid Suceava, Botoșani och
    # Galați), och Sovjetunionen klipps med den ogenomskurna gränsen. Där läggs Rumäniens ogenomskurna gräns 1947 tillbaka efter
    # förenklingen de åren, annars blir fält på cirka 2 500 km² utan stat (1947–1989 ritas de som Sovjetunionen, som förut)
    'osteuropa-rumanien': {'area': ('snitt', ('clio', 'Kingdom of Romania', 1947), ('rutor', RUMANIEN_OST)),
                           'from': 1945, 'to': 1946, 'strict': True, 'efter': True, 'remove': [], 'add': ['rumanien']},
    # Österrike 1945–1946 (#1469): Renners provisoriska regering tillträdde 27 april 1945 och erkändes av västmakterna 20 oktober 1945;
    # landet var ockuperat i fyra zoner till 1955 (wp-allied-occupied-austria). Cliopatria ritar zonerna 1945 och den sovjetiska zonen
    # (Niederösterreich, Burgenland, Mühlviertel och delar av Wien) 1946. Österrike ritas med sin gräns 1947, som klipps bort ur de fyra
    # makterna efter förenklingen: Sovjetunionen 1945–1946, de tre västmakterna bara 1945, så att deras perioder delas som förut
    # från 1946 (de har inte Österrike 1946 i Cliopatria)
    'osterrike-zoner': {'area': ('clio', 'Second Republic of Austria', 1947), 'from': 1945, 'to': 1946, 'strict': True, 'efter': True,
                        'remove': ['sovjetunionen'], 'add': []},
    # För västmakterna är området rutan kring Österrike utom Tyskland i Natural Earth (där zonerna i Tyskland står kvar), eftersom deras
    # förenklade gränser annars blir kvar som remsor över Österrikes förenklade gräns mot Italien och Jugoslavien (cirka 2 000 km²)
    'osterrike-zoner-1945': {'area': ('skillnad', ('rutor', [OSTERRIKE_RUTA]), ('ne', ['tyskland'])), 'from': 1945, 'to': 1945,
                             'strict': True, 'efter': True, 'remove': ['usa', 'brittiska-imperiet', 'franska-kolonialvaldet'], 'add': []},
    # och Tjeckoslovakiens sida mot Tyskland (som tjeckoslovakien-zoner 1947–1949 nedan), där USA:s och Sovjetunionens förenklade
    # gränser annars ligger över Tjeckoslovakiens
    'tjeckoslovakien-zoner-1945': {'area': ('ne', ['tjeckien-ne']), 'from': 1945, 'to': 1946, 'strict': True, 'efter': True,
                                   'remove': ['usa', 'sovjetunionen'], 'add': []},
    # Kuwait 1990 (#1469): Irak invaderade landet 2 augusti 1990 och annekterade det; FN:s säkerhetsråd förklarade annekteringen
    # olaglig ("illegal") 9 augusti 1990 (resolution 662), och landet befriades i februari 1991 (wp-iraqi-invasion-kuwait, wp-unsc-662).
    # Cliopatria räknar landet till Irak 1990; Kuwaits gräns 1989 (fill i GROUPS) klipps bort ur Irak efter förenklingen, och Iraks
    # yta räknas utan Kuwait (yta). Både den ogenomskurna och den förenklade gränsen klipps bort, så att Irak inte ritas på kuwaitisk
    # mark och inte under Kuwaits förenklade gräns (annars cirka 600 km² i båda länderna)
    'kuwait-irak': {'area': ('union', ('clio', 'State of Kuwait', 1989), ('forenklad', 'State of Kuwait', 1989)), 'from': 1990,
                    'to': 1990, 'strict': True, 'efter': True, 'yta': True, 'remove': ['irak'], 'add': []},
    # Oder–Neisse (#1750): Cliopatrias Polen sträcker sig väster om gränsen (Frankfurt an der Oder och Görlitz ligger i
    # Polen). Tysklands gräns i Natural Earth klipps ur Polen, och den tyska sidan längs gränsen läggs till DDR och Tyskland
    'oder-polen': {'area': ('ne', ['tyskland']), 'from': 1945, 'strict': True, 'remove': ['polen'], 'add': []},
    # och Polens sida av gränsen i rutan (Cliopatrias Polen 1960 utom Tyskland) läggs tillbaka efter förenklingen (Słubice)
    'oder-polen-sida': {'area': ('skillnad', ('snitt', ('clio', 'Republic of Poland', 1960), ('rutor', [ODER])), ('ne', ['tyskland'])),
                        'from': 1945, 'strict': True, 'remove': [], 'add': ['polen']},
    'oder-ddr': {'area': ('snitt', ('ne', ['osttyska-lander']), ('rutor', [ODER])), 'from': 1949, 'to': 1990, 'strict': True,
                 'remove': [], 'add': ['osttyskland']},
    'oder-tyskland': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [ODER])), 'from': 1991, 'strict': True,
                      'remove': [], 'add': ['tyskland']},
    # Och den polska och tjeckiska sidan i rutan (allt utanför Tysklands gräns) klipps ur DDR och Tyskland, så att den
    # förenklade gränsen inte buktar in över Słubice och Zgorzelec
    'oder-ej-tyskland': {'area': ('skillnad', ('rutor', [ODER]), ('ne', ['tyskland'])), 'from': 1949, 'strict': True,
                         'remove': ['osttyskland', 'tyskland'], 'add': []},
    # Świnoujście (#1781): Cliopatria saknar Usedom och västra Wolin, så Świnoujście var utan stat från 1945. Gränsen från
    # Potsdam går strax väster om staden, och polsk förvaltning tog över i juli 1945 (en.wikipedia "Świnoujście"). Polens sida i
    # rutan enligt Natural Earth läggs till Polen från 1945, efter förenklingen
    'oder-polen-oarna': {'area': ('skillnad', ('snitt', ('ne', ['polen-ne']), ('rutor', [ODER])), ('ne', ['tyskland'])),
                         'from': 1945, 'strict': True, 'efter': True, 'remove': ['osttyskland', 'tyskland'], 'add': ['polen']},
    # och Tysklands sida (Usedom och Altwarp) till DDR och Tyskland, där delstaternas gräns i Natural Earth och avrundningen till
    # två decimaler inte når kusten (Peenemünde)
    'oder-ddr-usedom': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [ODER])), 'from': 1949, 'strict': True,
                        'efter': True, 'remove': [], 'add': ['osttyskland', 'tyskland']},
    # Polens gräns är avrundad till två decimaler och gick därefter in över DDR:s och Tysklands gräns (cirka 20 km²); Tysklands sida
    # i rutan klipps ur Polen efter förenklingen, så att gränsen längs Oder och Neisse är Natural Earths på båda sidor
    'oder-polen-efter': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [ODER])), 'from': 1945, 'strict': True, 'efter': True,
                         'remove': ['polen'], 'add': []},
    # Cliopatrias Sovjetunionen har kvar Västpommern och en remsa väster om Oder till 1952, så Sovjetunionen ritades över Polen
    # 1945–1952 och över DDR 1949–1952 (Stettiner Haff). Polens sida klipps ur Sovjetunionen 1945–1952 och Tysklands 1949–1952
    'oder-sovjet-polen': {'area': ('skillnad', ('snitt', ('ne', ['polen-ne']), ('rutor', [ODER])), ('ne', ['tyskland'])),
                          'from': 1945, 'to': 1952, 'strict': True, 'efter': True, 'remove': ['sovjetunionen'], 'add': []},
    'oder-sovjet-ddr': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [ODER])), 'from': 1949, 'to': 1952, 'strict': True,
                        'efter': True, 'remove': ['sovjetunionen'], 'add': []},
    # Kaliningradområdet (#1750): Sovjetunionen förenklas med 0,3 grader, och sedan perioderna delades 1949 och 1953
    # försvann en remsa längs kusten (Baltijsk). Sovjetunionens gräns 1960 i en ruta kring området läggs tillbaka, utom Polen
    # enligt Natural Earth
    'kaliningrad': {'area': ('skillnad', ('snitt', ('clio', 'Union of Soviet Socialist Republics', 1960),
                                          ('rutor', [(19.4, 54.2, 22.95, 55.4)])), ('ne', ['polen-ne'])),
                    'from': 1945, 'to': 1989, 'strict': True, 'remove': [], 'add': ['sovjetunionen']},
    # och Polen i samma ruta klipps bort efter förenklingen, så att Sovjetunionen inte buktar in över Ermland-Masurien
    'kaliningrad-polen': {'area': POLEN_ERMLAND, 'from': 1945, 'to': 1989,
                          'strict': True, 'remove': ['sovjetunionen'], 'add': []},
    # Fria staden Danzig (#1746): Cliopatria räknar Memelområdet till fristaden 1919–1935. Det förvaltades av de allierade
    # till 1923 och hörde sedan till Litauen; delen tas bort som källfel
    # Äldre gränsfel kring Tyskland (#1755)
    # Forbach i Lorraine: Cliopatria räknar en bit av Moselle till Weimarrepubliken från 1932 och till Nazityskland, men den hörde
    # till Frankrike 1919–1940. Frankrikes gräns i Natural Earth klipps ur Tyskland 1920–1939 (inte 1940–1944, då Alsace-Moselle
    # var annekterat i praktiken och Cliopatria räknar det till Nazityskland)
    'frankrike-weimar': {'area': FRANKRIKE_LAUTER, 'from': 1920, 'to': 1932, 'strict': True, 'efter': True,
                         'remove': ['weimarrepubliken'], 'add': []},
    'frankrike-nazityskland': {'area': FRANKRIKE_LAUTER, 'from': 1933, 'to': 1939, 'strict': True, 'efter': True,
                               'remove': ['nazityskland'], 'add': []},
    # Gränsen följer Natural Earth på båda sidor 1920–1939 (1930–1939 före #1766, när Rhenlandet ritades som Frankrike till och
    # med 1929), så att förenklingen inte lämnar tomma fält eller ritar dubbelt. Saarområdet hålls utanför Tyskland till och med 1934.
    # Natural Earths gräns vid Lauter ligger ungefär en km fel; remsan LAUTER (#1767) räknas till Frankrike i TYSKA_SIDAN och
    # FRANSKA_SIDAN, så att Wissembourg, Scheibenhard och Lauterbourg ritas i Frankrike (en approximation, se LAUTER)
    'gransen-weimar': {'area': ('skillnad', TYSKA_SIDAN, SAAR), 'from': 1920, 'to': 1932, 'strict': True, 'efter': True,
                       'remove': [], 'add': ['weimarrepubliken']},
    'gransen-nazityskland-saar': {'area': ('skillnad', TYSKA_SIDAN, SAAR), 'from': 1933, 'to': 1934, 'strict': True, 'efter': True,
                                  'remove': [], 'add': ['nazityskland']},
    'gransen-nazityskland': {'area': TYSKA_SIDAN, 'from': 1935, 'to': 1939, 'strict': True, 'efter': True,
                             'remove': [], 'add': ['nazityskland']},
    'gransen-frankrike': {'area': FRANSKA_SIDAN, 'from': 1920, 'to': 1939, 'strict': True, 'efter': True,
                          'remove': [], 'add': ['franska-kolonialvaldet']},
    # Perioden 1930–1931 förenklas för sig och buktar då in över Schweiz och Luxemburg; deras gränser i Cliopatria klipps bort
    'frankrike-1930-grannar': {'area': ('clio-union', [('Swiss Confederation', 1930), ('Luxembourg', 1930)]), 'from': 1930,
                               'to': 1931, 'strict': True, 'efter': True, 'remove': ['franska-kolonialvaldet'], 'add': []},
    # och Schweiz förenklade gräns buktar ut över fransk mark (Jura, Genève); Frankrike i Natural Earth klipps ur Schweiz 1930–1939
    'schweiz-frankrike': {'area': ('ne', ['frankrike-ne']), 'from': 1930, 'to': 1939, 'strict': True, 'efter': True,
                          'remove': ['schweiz'], 'add': []},
    # Jura och Sundgau (#1771): gränsen mellan Frankrike och Schweiz är i stort sett från 1815 (en.wikipedia "France–Switzerland
    # border"; små byten, bland annat för flygplatsen i Genève 1960). I rutan JURA följer den Natural Earth från 1919, så att Sundgau
    # och Jura inte blir utan stat (Altkirch, Delle, Ferrette) och länderna inte ritas över varandra. 1940–1944 följer Frankrikes sida
    # Cliopatria
    'frankrike-jura': {'area': ('snitt', ('ne', ['frankrike-ne']), ('rutor', [JURA])), 'from': 1919, 'to': 1939, 'strict': True,
                       'efter': True, 'remove': [], 'add': ['franska-kolonialvaldet']},
    'frankrike-jura-1945': {'area': ('snitt', ('ne', ['frankrike-ne']), ('rutor', [JURA])), 'from': 1945, 'strict': True,
                            'efter': True, 'remove': [], 'add': ['franska-kolonialvaldet', 'frankrike']},
    'jura-frankrike-schweiz': {'area': ('snitt', ('ne', ['frankrike-ne']), ('rutor', [JURA])), 'from': 1919, 'strict': True,
                               'efter': True, 'remove': ['schweiz'], 'add': []},
    'jura-schweiz': {'area': ('snitt', ('ne', ['schweiz-ne']), ('rutor', [JURA])), 'from': 1919, 'strict': True, 'efter': True,
                     'remove': ['franska-kolonialvaldet', 'frankrike', 'nazityskland'], 'add': ['schweiz']},
    # Cliopatrias Italien 1943 ligger över Genève (#1781): Schweiz i Natural Earth i rutan klipps ur Italien det året
    'jura-schweiz-italien': {'area': ('snitt', ('ne', ['schweiz-ne']), ('rutor', [JURA])), 'from': 1943, 'to': 1943, 'strict': True,
                             'efter': True, 'remove': ['italien'], 'add': []},
    # 1940–1944 (#1781): Frankrikes sida följer också Natural Earth. Cliopatria delar den mellan Nazityskland (ockuperade zonen och
    # Elsass), Vichyregimen (1940–1942) och Italien (1943), och räknar en remsa längs gränsen till Schweiz (Delle, Jougne,
    # Bois-d'Amont, Pays de Gex); varje del av remsan går till den innehavare den gränsar mest mot (holder_part). Linjen
    # mellan zonerna är Cliopatrias. Demarkationslinjen började vid gränsen sydväst om Genève och Pays de Gex låg öster om den
    # (fr.wikipedia "Ligne de démarcation (France)"), så remsan vid Gex hör till Nazityskland, som i Cliopatria vid Les Rousses
    'jura-nazi-1940': {'area': ('innehavare', JURA_FR, 'Swiss Confederation', 1940, JURA_NAZI, [JURA_VICHY]), 'from': 1940,
                       'to': 1942, 'strict': True, 'efter': True, 'remove': ['franska-kolonialvaldet'], 'add': ['nazityskland']},
    'jura-vichy-1940': {'area': ('innehavare', JURA_FR, 'Swiss Confederation', 1940, JURA_VICHY, [JURA_NAZI]), 'from': 1940,
                        'to': 1942, 'strict': True, 'efter': True, 'remove': ['nazityskland'], 'add': ['franska-kolonialvaldet']},
    'jura-nazi-1943': {'area': ('innehavare', JURA_FR, 'Swiss Confederation', 1943, JURA_NAZI, [JURA_ITALIEN]), 'from': 1943,
                       'to': 1943, 'strict': True, 'efter': True, 'remove': ['italien'], 'add': ['nazityskland']},
    'jura-italien-1943': {'area': ('innehavare', JURA_FR, 'Swiss Confederation', 1943, JURA_ITALIEN, [JURA_NAZI]), 'from': 1943,
                          'to': 1943, 'strict': True, 'efter': True, 'remove': ['nazityskland'], 'add': ['italien']},
    'jura-nazi-1944': {'area': JURA_FR, 'from': 1944, 'to': 1944, 'strict': True, 'efter': True, 'remove': ['italien'],
                       'add': ['nazityskland']},
    'gransen-frankrike-tyska-sidan': {'area': TYSKA_SIDAN, 'from': 1930, 'to': 1939, 'strict': True, 'efter': True,
                                      'remove': ['franska-kolonialvaldet'], 'add': []},
    # Lindau: Cliopatria har ingen stat där från 1950. Landkreis Lindau hörde till den franska zonen och återförenades med Bayern
    # 1 september 1955 (de.wikipedia "Landkreis Lindau (Bodensee)"), men staden och kretsen var med i förbundsdagsvalet 1949
    # (en.wikipedia "Oberallgäu (electoral district)"). Tysklands gräns i Natural Earth i rutan läggs till Västtyskland från 1950
    # och till Tyskland, och klipps ur Fjärde republiken (som har en bit vid Wangen till 1957)
    'lindau-brd': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [LINDAU])), 'from': 1950, 'to': 1990, 'strict': True, 'efter': True,
                   'remove': [], 'add': ['vasttyskland']},
    'lindau-tyskland': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [LINDAU])), 'from': 1991, 'strict': True, 'efter': True,
                        'remove': [], 'add': ['tyskland']},
    # Österrikes och Schweiz förenklade gränser går in över Lindau och Bodensees tyska strand
    'lindau-grannar': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [LINDAU])), 'from': 1945, 'strict': True, 'efter': True,
                       'remove': ['osterrike', 'schweiz'], 'add': []},
    'lindau-frankrike': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [LINDAU])), 'from': 1950, 'to': 1957, 'strict': True, 'efter': True,
                         'remove': ['franska-kolonialvaldet'], 'add': []},
    # Selb i Bayern: Tjeckoslovakiens förenklade gräns buktar in över gränsen. Tysklands gräns i Natural Earth klipps ur den
    'tyskland-tjeckoslovakien': {'area': ('ne', ['tyskland']), 'from': 1945, 'to': 1992, 'strict': True, 'efter': True,
                                 'remove': ['tjeckoslovakien'], 'add': []},
    # Gränsen mellan Tjeckoslovakien och Tyskland följer Natural Earth på båda sidor 1949–1992, så att inga tomma fält blir kvar
    'tjeckiska-sidan': {'area': ('ne', ['tjeckien-ne']), 'from': 1945, 'to': 1992, 'strict': True, 'efter': True,
                        'remove': ['vasttyskland', 'osttyskland'], 'add': ['tjeckoslovakien']},
    'tjeckiska-sidan-tyskland': {'area': ('ne', ['tjeckien-ne']), 'from': 1991, 'strict': True, 'efter': True,
                                 'remove': ['tyskland'], 'add': []},
    'tjeckiska-gransen-brd': {'area': ('snitt', ('ne', ['vasttyska-granslander']), ('rutor', [TJECKISKA_GRANSEN])), 'from': 1950,
                              'to': 1990, 'strict': True, 'efter': True, 'remove': [], 'add': ['vasttyskland']},
    'tjeckiska-gransen-ddr': {'area': ('snitt', ('ne', ['osttyska-lander']), ('rutor', [TJECKISKA_GRANSEN])), 'from': 1949,
                              'to': 1990, 'strict': True, 'efter': True, 'remove': [], 'add': ['osttyskland']},
    'tjeckiska-gransen-tyskland': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [TJECKISKA_GRANSEN])), 'from': 1991,
                                   'strict': True, 'efter': True, 'remove': [], 'add': ['tyskland']},
    # Tjeckien (från 1992 i Cliopatria) och Österrike: deras förenklade gränser går annars in över den tyska (och för Österrike den tjeckiska)
    # sidan, som nu följer Natural Earth
    'tjeckiska-gransen-tjeckien': {'area': ('snitt', ('ne', ['tyskland']), ('rutor', [TJECKISKA_GRANSEN])), 'from': 1992,
                                   'strict': True, 'efter': True, 'remove': ['tjeckien'], 'add': []},
    'tjeckiska-sidan-tjeckien': {'area': ('ne', ['tjeckien-ne']), 'from': 1992, 'strict': True, 'efter': True,
                                 'remove': [], 'add': ['tjeckien']},
    'tjeckiska-gransen-osterrike': {'area': ('snitt', ('ne', ['tyskland', 'tjeckien-ne']), ('rutor', [TJECKISKA_GRANSEN])),
                                    'from': 1945, 'strict': True, 'efter': True, 'remove': ['osterrike'], 'add': []},
    # Gangelt: Nederländernas förenklade gräns 1950–1962 tar med en bit av Västtyskland. Förbundsrepublikens gräns 1955 i
    # Cliopatria (utan Selfkant och Elten) klipps ur Nederländerna, utom det som ligger i Nederländerna i Natural Earth
    'brd-nederlanderna': {'area': BRD_MOT_NEDERLANDERNA, 'from': 1950, 'to': 1962, 'strict': True, 'efter': True,
                          'remove': ['nederlanderna'], 'add': ['vasttyskland']},
    # Och från andra hållet: Cliopatrias Förbundsrepublik tar med nederländsk mark vid (6,07, 51,28). Nederländerna i Natural
    # Earth klipps ur Västtyskland och Tyskland
    'nederlanderna-brd': {'area': ('ne', ['nederlanderna-ne']), 'from': 1950, 'strict': True, 'efter': True,
                          'remove': ['vasttyskland', 'tyskland'], 'add': []},
    # och läggs till Nederländerna, vars förenklade gräns annars inte når fram till gränsen
    'nederlanderna-ne': {'area': ('ne', ['nederlanderna-ne']), 'from': 1950, 'strict': True, 'efter': True,
                         'remove': [], 'add': ['nederlanderna']},
    # Kaliningradområdet 1990–2024: Sovjetunionens och Ryska federationens förenklade gränser lämnar stora tomma ytor (Baltijsk
    # utan stat 1992–2013). Rysslands gräns i Natural Earth i rutan läggs tillbaka, och Polen och Litauen i Natural Earth klipps bort
    # Från 1945 (#1771): Sovjetunionens förenklade gräns lämnar annars rysk mark vid gränsen mot Polen utan stat 1945–1989
    'kaliningrad-sovjet': {'area': ('ne', ['kaliningrad-ne']), 'from': 1945, 'to': 1991, 'strict': True, 'efter': True,
                           'remove': [], 'add': ['sovjetunionen']},
    'kaliningrad-ryssland': {'area': ('ne', ['kaliningrad-ne']), 'from': 1992, 'strict': True, 'efter': True,
                             'remove': [], 'add': ['ryska-federationen']},
    # Och från andra hållet: Polens och Litauens förenklade gränser går in i Kaliningradområdet
    'polen-kaliningrad': {'area': ('ne', ['kaliningrad-ne']), 'from': 1945, 'strict': True, 'efter': True,
                          'remove': ['polen'], 'add': []},
    'litauen-kaliningrad': {'area': ('ne', ['kaliningrad-ne']), 'from': 1990, 'strict': True, 'efter': True,
                            'remove': ['litauen'], 'add': []},
    # och Litauens sida av gränsen läggs till Litauen, vars förenklade gräns annars inte når fram (Kybartai, Pagėgiai)
    'litauen-ne': {'area': LITAUEN_UTAN_RU, 'from': 1990, 'strict': True, 'efter': True,
                   'remove': [], 'add': ['litauen']},
    'kaliningrad-grannar': {'area': POLEN_ERMLAND, 'from': 1990,
                            'strict': True, 'efter': True, 'remove': ['sovjetunionen', 'ryska-federationen'], 'add': []},
    # Ermland (#1771): Polens förenklade gräns når inte fram till gränsen mot Kaliningradområdet, så polsk mark vid (20,55, 54,36) var
    # utan stat från 1945 (Cliopatria räknar den till Sovjetunionen och Ryssland, som klipps bort ovan). Polen i Natural Earth i rutan
    # läggs till Polen
    'polen-ermland': {'area': POLEN_ERMLAND, 'from': 1945, 'strict': True, 'efter': True,
                      'remove': [], 'add': ['polen']},
    # och klipps ur Sovjetunionen också efter avrundningen ('kaliningrad-polen' klipps före den, och avrundningen till 0,1 grad
    # lägger tillbaka en remsa polsk mark)
    'ermland-sovjet': {'area': POLEN_ERMLAND, 'from': 1945, 'to': 1991, 'strict': True,
                       'efter': True, 'remove': ['sovjetunionen'], 'add': []},
    # Vid trelandspunkten med Litauen (Suwałki) går Polens och Litauens förenklade gränser in i varandra
    'polen-litauen': {'area': ('ne', ['litauen-ne']), 'from': 1945, 'strict': True, 'efter': True, 'remove': ['polen'], 'add': []},
    'litauen-polen': {'area': POLEN_ERMLAND, 'from': 1990, 'strict': True, 'efter': True,
                      'remove': ['litauen'], 'add': []},
    # och vid trelandspunkten med Tjeckoslovakien (Zittau) Polens och Tjeckoslovakiens; Polens sida i rutan (Bogatynia) läggs till Polen
    'polen-tjeckien': {'area': ('ne', ['tjeckien-ne']), 'from': 1945, 'strict': True, 'efter': True, 'remove': ['polen'], 'add': []},
    'tjeckien-polen': {'area': ('snitt', ('ne', ['polen-ne']), ('rutor', [TJECKISKA_GRANSEN])), 'from': 1945, 'strict': True,
                       'efter': True, 'remove': ['tjeckoslovakien', 'tjeckien', 'sovjetunionen'], 'add': ['polen']},
    # Kuriska näset (#1771): Cliopatria har ingen stat på näset. Den litauiska delen med Nida hörde till Litauen från 1945
    # (en.wikipedia "Curonian Spit"); Litauen i Natural Earth (rutan når 55,75 grader nord) läggs till Sovjetunionen 1945–1989.
    # Från 1990 läggs den till Litauen ('litauen-ne' ovan)
    'litauen-sovjet': {'area': ('ne', ['litauen-ne']), 'from': 1945, 'to': 1989, 'strict': True, 'efter': True,
                       'remove': [], 'add': ['sovjetunionen']},
    # och Litauens sida mot Kaliningradområdet klipps ur Sovjetunionen och Ryssland från 1990 (Natural Earth minus Cliopatrias Ryssland)
    'kaliningrad-grannar-lt': {'area': ('snitt', LITAUEN_UTAN_RU, ('rutor', [KALININGRAD])), 'from': 1990, 'strict': True,
                               'efter': True, 'remove': ['sovjetunionen', 'ryska-federationen'], 'add': []},
    # Remsorna som Natural Earth räknar till Polen eller Litauen men Cliopatria till Ryssland (Bagrationovsk) hör till Kaliningradområdet
    'kaliningrad-remsa-pl': {'area': REMSA_PL, 'from': 1945, 'strict': True, 'efter': True,
                             'remove': ['polen'], 'add': ['sovjetunionen', 'ryska-federationen']},
    'danzig-memel': {'area': ('rutor', [(20.8, 55.0, 22.6, 56.0)]), 'parts': True, 'from': 1919, 'to': 1935,
                     'remove': ['fria-staden-danzig'], 'add': []},
    # Cliopatrias gräns för fristaden överlappar grannarnas (Polen i väster, Ostpreussen i öster); grannarnas gränser i
    # Cliopatria klipps bort, så att inget ritas två gånger. Gränsen stämmer ändå bara ungefär (Zoppot ligger i Polen och
    # Marienburg i fristaden), vilket står i rutan Om kartan
    'danzig-grannar': {'area': ('clio-union', [('Second Polish Republic', 1925), ('Weimar Republic', 1925), ('Nazi Germany', 1937)]),
                       'from': 1920, 'to': 1939, 'strict': True, 'remove': ['fria-staden-danzig'], 'add': []},
    # och fristaden klipps ur Weimarrepublikens och Nazitysklands förenklade gränser, som annars buktar in över den
    'danzig-ur-tyskland': {'area': ('clio', 'Free City of Danzig', 1936), 'from': 1920, 'to': 1939, 'strict': True,
                           'remove': ['weimarrepubliken', 'nazityskland'], 'add': []},
    # Nazi Germany har småbitar (mest vatten mellan grannarnas gränser) i länder som Tyskland aldrig höll eller ännu inte
    # hade ockuperat. ('rutor', [(väst, syd, öst, nord), ...]) med 'parts': bara de delar av riket som ligger helt inne i en
    # ruta tas bort, så att rutan aldrig klipper i rikets sammanhängande yta
    'nazityskland-sverige': {'area': ('rutor', [(18.2, 59.2, 18.8, 59.6)]), 'parts': True,  # Stockholms skärgård
                             'from': 1933, 'to': 1944, 'remove': ['nazityskland'], 'add': []},
    'nazityskland-norge': {'area': ('rutor', [(10.3, 63.4, 10.9, 63.7), (21.6, 70.0, 22.1, 70.5)]), 'parts': True,
                           'from': 1933, 'to': 1939, 'remove': ['nazityskland'], 'add': []},  # Trondheim och Finnmark före 1940
    'nazityskland-karelen': {'area': ('rutor', [(33.8, 61.0, 36.3, 63.4)]), 'parts': True,  # ryska Karelen
                             'from': 1933, 'to': 1944, 'remove': ['nazityskland'], 'add': []},
    'nazityskland-estland': {'area': ('rutor', [(27.6, 57.7, 28.2, 59.1)]), 'parts': True,  # vid Peipussjön före 1941
                             'from': 1933, 'to': 1940, 'remove': ['nazityskland'], 'add': []},
    'nazityskland-naxos': {'area': ('rutor', [(25.2, 36.9, 25.7, 37.3)]), 'parts': True,  # Naxos före 1941
                           'from': 1933, 'to': 1940, 'remove': ['nazityskland'], 'add': []},
    'nazityskland-levanten': {'area': ('rutor', [(35.6, 32.6, 36.0, 33.4)]), 'parts': True,
                              'from': 1933, 'to': 1944, 'remove': ['nazityskland'], 'add': []},
    # Gränsen mellan Sudan och Sydsudan (#1534): Cliopatrias gränser 2014 delar inget område, men förenklingen (0,2 grader) ritar
    # cirka 1 400 km2 i båda länderna och lämnar cirka 2 500 km2 utan stat längs gränsen. I rutorna längs gränsen (SUDANGRANSEN)
    # läggs båda ländernas ogenomskurna gräns i Cliopatria 2014 tillbaka efter förenklingen, och var och en klipps ur grannen
    'sudan-mot-sydsudan': {'area': ('snitt', ('clio', 'Republic of Sudan', 2014), ('rutor', SUDANGRANSEN)), 'from': 2011,
                           'strict': True, 'efter': True, 'remove': ['sydsudan'], 'add': ['sudan']},
    'sydsudan-mot-sudan': {'area': ('snitt', ('clio', 'South Sudan', 2014), ('rutor', SUDANGRANSEN)), 'from': 2011,
                           'strict': True, 'efter': True, 'remove': ['sudan'], 'add': ['sydsudan']},
    # Gränsen mellan Sydkorea och Nordkorea (#1500): Cliopatrias gränser delar inget område, men förenklingen (0,2 grader)
    # lämnar en remsa utan stat längs 38:e breddgraden 1948–1952 (cirka 4 700 km2) och fält längs stilleståndslinjen från 1953.
    # Förut täckte USA:s yta remsan 1948–1966. I rutorna längs gränsen läggs båda ländernas ogenomskurna gräns i Cliopatria
    # tillbaka efter förenklingen, och var och en klipps ur grannen (som Sudan och Sydsudan)
    'sydkorea-38': {'area': ('snitt', ('clio', 'Republic of Korea', 1950), ('rutor', KOREA38)), 'from': 1948, 'to': 1952,
                    'strict': True, 'efter': True, 'remove': ['nordkorea'], 'add': ['sydkorea']},
    'nordkorea-38': {'area': ('snitt', ('clio', "Democratic People's Republic of Korea", 1950), ('rutor', KOREA38)), 'from': 1948,
                     'to': 1952, 'strict': True, 'efter': True, 'remove': ['sydkorea'], 'add': ['nordkorea']},
    'sydkorea-dmz': {'area': ('snitt', ('clio', 'Republic of Korea', 1960), ('rutor', KOREAGRANSEN)), 'from': 1953,
                     'strict': True, 'efter': True, 'remove': ['nordkorea'], 'add': ['sydkorea']},
    'nordkorea-dmz': {'area': ('snitt', ('clio', "Democratic People's Republic of Korea", 1960), ('rutor', KOREAGRANSEN)),
                      'from': 1953, 'strict': True, 'efter': True, 'remove': ['sydkorea'], 'add': ['nordkorea']},
    # Zanzibar (#1534): Tanganyika och Zanzibar gick samman 26 april 1964 (FN, un-member-tanzania). Cliopatria saknar Pemba helt
    # och räknar Unguja till Tanzania först från 1967, och förenklingen tar bort Unguja. Öarna (Unguja och Pemba i Tanzanias gräns i
    # Natural Earth) läggs till Tanzania från 1964, efter förenklingen
    'zanzibar-tanzania': {'area': ('ne', ['unguja-ne', 'pemba-ne']), 'from': 1964, 'strict': True, 'efter': True,
                          'remove': [], 'add': ['tanzania']},
    # Bodensee, Basel och Vorarlberg (#1771): i rutorna ALP följer gränserna mellan Tyskland, Schweiz, Österrike och Frankrike
    # Natural Earth från 1919. Varje lands mark läggs till den stat som höll den och klipps ur grannarna. Källfel i Cliopatria:
    # Hörbranz i Weimarrepubliken och Nazityskland 1920–1937, Konstanz i Schweiz till 1949, Kreuzlingen i Förbundsrepubliken från
    # 1950, Basel i Fjärde republiken 1946–1949 och Riehen i Nazityskland 1940–1944 (Schweiz invaderades aldrig, en.wikipedia
    # "Switzerland during the World Wars"). Tysk mark 1945–1949 följer ockupationszonerna i Cliopatria, utom Bayern (nedan)
    'alp-schweiz': {'area': ('snitt', ('ne', ['schweiz-ne']), ALP), 'from': 1919, 'strict': True, 'efter': True,
                    'remove': ['osterrike', 'tyska-riket', 'weimarrepubliken', 'nazityskland', 'franska-kolonialvaldet', 'frankrike',
                               'vasttyskland', 'tyskland'], 'add': ['schweiz']},
    'alp-schweiz-zoner': {'area': ('snitt', ('ne', ['schweiz-ne']), ALP), 'from': 1945, 'to': 1949, 'strict': True, 'efter': True,
                          'remove': ['usa'], 'add': []},
    # Österrike 1919–1937 och från 1945 (Vorarlberg förblev österrikiskt efter folkomröstningen 1919, en.wikipedia "Vorarlberg");
    # Nazityskland 1938–1944. 1945 ritas Österrike i stället för ockupationszonerna (osterrike-zoner, #1469)
    'alp-osterrike': {'area': ('snitt', ('ne', ['osterrike-ne']), ALP), 'from': 1919, 'strict': True, 'efter': True,
                      'remove': ['schweiz', 'tyska-riket', 'weimarrepubliken', 'vasttyskland', 'tyskland'], 'add': ['osterrike']},
    'alp-osterrike-1933': {'area': ('snitt', ('ne', ['osterrike-ne']), ALP), 'from': 1933, 'to': 1937, 'strict': True, 'efter': True,
                           'remove': ['nazityskland'], 'add': []},
    'alp-osterrike-anschluss': {'area': ('snitt', ('ne', ['osterrike-ne']), ALP), 'from': 1938, 'to': 1944, 'strict': True,
                                'efter': True, 'remove': [], 'add': ['nazityskland']},
    'alp-osterrike-zoner': {'area': ('snitt', ('ne', ['osterrike-ne']), ALP), 'from': 1946, 'strict': True, 'efter': True,
                            'remove': ['usa', 'franska-kolonialvaldet'], 'add': []},
    # och 1945, då Cliopatria ritar zonerna i stället för Österrike (#1469); egen post, så att perioderna delas som förut från 1946
    'alp-osterrike-zoner-1945': {'area': ('snitt', ('ne', ['osterrike-ne']), ALP), 'from': 1945, 'to': 1945, 'strict': True,
                                 'efter': True, 'remove': ['usa', 'franska-kolonialvaldet'], 'add': []},
    # Tysklands mark: Tyska riket 1919, Weimarrepubliken, Nazityskland, Västtyskland och Tyskland (var och en bara sina år)
    'alp-tyskland': {'area': ('snitt', ('ne', ['tyskland']), ALP), 'from': 1919, 'strict': True, 'efter': True,
                     'remove': ['schweiz', 'osterrike'], 'add': ['tyska-riket', 'weimarrepubliken', 'nazityskland', 'vasttyskland', 'tyskland']},
    'alp-tyskland-frankrike': {'area': ('snitt', ('ne', ['tyskland']), ALP), 'from': 1919, 'to': 1944, 'strict': True, 'efter': True,
                               'remove': ['franska-kolonialvaldet'], 'add': []},
    'alp-tyskland-frankrike-1950': {'area': ('snitt', ('ne', ['tyskland']), ALP), 'from': 1950, 'strict': True, 'efter': True,
                                    'remove': ['franska-kolonialvaldet', 'frankrike'], 'add': []},
    # Frankrikes mark vid Basel (Saint-Louis, Sundgau). 1940–1944 följer Cliopatria (Alsace annekterat i praktiken)
    'alp-frankrike-schweiz': {'area': ('snitt', ('ne', ['frankrike-ne']), ALP), 'from': 1919, 'strict': True, 'efter': True,
                              'remove': ['schweiz'], 'add': []},
    'alp-frankrike': {'area': ('snitt', ('ne', ['frankrike-ne']), ALP), 'from': 1919, 'to': 1939, 'strict': True, 'efter': True,
                      'remove': ['tyska-riket', 'weimarrepubliken', 'nazityskland'], 'add': ['franska-kolonialvaldet']},
    'alp-frankrike-1945': {'area': ('snitt', ('ne', ['frankrike-ne']), ALP), 'from': 1945, 'strict': True, 'efter': True,
                           'remove': ['vasttyskland', 'tyskland'], 'add': ['franska-kolonialvaldet', 'frankrike']},
    # Liechtenstein ur Natural Earth: Österrikes och Schweiz förenklade gränser går in över landet
    'alp-liechtenstein': {'area': ('ne', ['liechtenstein']), 'from': 1919, 'strict': True, 'efter': True,
                          'remove': ['osterrike', 'schweiz'], 'add': []},
    # Före 1919 (#1781): Basel var utan stat 1871–1918 och Konstanz ritades i både Tyska riket och Schweiz. Gränsen mellan Tyskland
    # och Schweiz har i stort sett legat fast sedan 1501 (Rafzerfeld kom till Zürich 1651; en.wikipedia "Germany–Switzerland
    # border"), och gränsen mellan Österrike och Schweiz är från 1798 och var Österrikiska kejsardömets och Österrike-Ungerns västgräns (en.wikipedia
    # "Austria–Switzerland border"). Elsass med Saint-Louis hörde till Tyska riket 1871–1918 (en.wikipedia "Alsace–Lorraine").
    # I rutan HOCHRHEIN följer gränserna därför Natural Earth också före 1919: Schweiz från 1815 (gruppens perioder börjar då),
    # Tyska riket från 1871 och Österrike-Ungern från 1868. Före 1871 finns ingen grupp för Baden, Württemberg och Bayern, så den
    # tyska sidan är utan stat
    'hochrhein-schweiz-1815': {'area': ('snitt', ('ne', ['schweiz-ne']), ('rutor', [HOCHRHEIN])), 'from': 1815, 'to': 1918,
                               'strict': True, 'efter': True, 'remove': ['tyska-riket', 'osterrike-ungern'], 'add': ['schweiz']},
    'hochrhein-ej-schweiz-1815': {'area': ('skillnad', ('rutor', [HOCHRHEIN]), ('ne', ['schweiz-ne'])), 'from': 1815, 'to': 1918,
                                  'strict': True, 'efter': True, 'remove': ['schweiz'], 'add': []},
    'hochrhein-tyskland-1871': {'area': ('snitt', ('ne', ['tyskland', 'frankrike-ne']), ('rutor', [HOCHRHEIN])), 'from': 1871,
                                'to': 1918, 'strict': True, 'efter': True, 'remove': [], 'add': ['tyska-riket']},
    # (egen post från 1868, så att Österrike-Ungerns perioder inte delas 1871)
    'hochrhein-ej-osterrike-1868': {'area': ('snitt', ('ne', ['tyskland', 'frankrike-ne']), ('rutor', [HOCHRHEIN])), 'from': 1868,
                                    'to': 1918, 'strict': True, 'efter': True, 'remove': ['osterrike-ungern'], 'add': []},
    'hochrhein-osterrike-1868': {'area': ('snitt', ('ne', ['osterrike-ne']), ('rutor', [HOCHRHEIN])), 'from': 1868, 'to': 1918,
                                 'strict': True, 'efter': True, 'remove': ['tyska-riket'], 'add': ['osterrike-ungern']},
    'hochrhein-liechtenstein-1868': {'area': ('snitt', ('ne', ['liechtenstein']), ('rutor', [HOCHRHEIN])), 'from': 1868, 'to': 1918,
                                     'strict': True, 'efter': True, 'remove': ['osterrike-ungern'], 'add': []},
    # Bayern och Sachsen 1945–1949 (#1771): Cliopatrias zoner når inte fram till gränserna mot Tjeckoslovakien och Österrike, så
    # tyskt land vid Zittau, i Bayerska skogen och vid Passau var utan stat. Den amerikanska zonen omfattade Bayern utom Lindau och
    # den sovjetiska Sachsen och Thüringen (en.wikipedia "Allied-occupied Germany"); delstaterna i Natural Earth i rutorna läggs till
    'usazon-bayern': {'area': ('snitt', ('ne', ['vasttyska-granslander']), ('rutor', [TJECKISKA_GRANSEN, ALPGRANSEN])),
                      'from': 1945, 'to': 1949, 'strict': True, 'efter': True, 'remove': ['sovjetunionen'], 'add': ['usa']},
    # (delstaterna snittas med Tyskland i Natural Earth, eftersom deras gräns vid Neisse inte är exakt densamma)
    'sovjetzon-sachsen': {'area': ('skillnad', ('snitt', ('snitt', ('ne', ['osttyska-lander']), ('ne', ['tyskland'])),
                                                ('rutor', [TJECKISKA_GRANSEN, ODER])), ('ne', ['berlin'])),
                          'from': 1945, 'to': 1948, 'strict': True, 'efter': True, 'remove': ['usa'], 'add': ['sovjetunionen']},
    # Södra Baden och Württemberg-Hohenzollern hörde till den franska zonen (samma källa): Baden-Württemberg i Natural Earth i rutan
    # vid Bodensee (Tyskland utom Bayern) läggs till Fjärde republiken 1945–1949. Bayerns del (Lindau i den franska zonen, resten i
    # den amerikanska) följer Cliopatria, eftersom gränsen för Landkreis Lindau inte finns i våra källor
    'franskzon-baden-wurttemberg': {'area': ('skillnad', ('snitt', ('ne', ['tyskland']), ('rutor', [HOCHRHEIN])),
                                             ('ne', ['vasttyska-granslander'])),
                                    'from': 1945, 'to': 1949, 'strict': True, 'efter': True, 'remove': ['usa'],
                                    'add': ['franska-kolonialvaldet']},
    # Västra Allgäu 1945–1949 (#1781): fält kring Weiler och Oberstaufen i Bayern var utan stat. Bayerns mark i rutan ALLGAU (Natural
    # Earth admin 1) delas mellan den franska zonen och USA längs Cliopatrias egen linje (zone_part), så att ingen ny linje dras; i
    # Bayern räknas bara Cliopatrias franska yta kring Lindau som fransk, inte de bitar av den franska zonen i Österrike som
    # Cliopatria 1945 ritar in över Bayern vid Oberstdorf. Källorna skiljer sig om Weiler im Allgäu: Landkreis Lindau (franska
    # zonen) enligt de.wikipedia "Landkreis Lindau (Bodensee)", USA i Cliopatria. Württemberg följer Cliopatria: en ifyllning där
    # gav en zongräns längs rutans nordkant (geografen), eftersom Cliopatrias USA i Württemberg (Isny, Leutkirch, Ulm) är en enda
    # sammanhängande yta. Fältet kring Leutkirch och Memmingen är därför kvar utan stat, och Isny och Leutkirch, som hörde till den
    # franska zonen (de.wikipedia "Landkreis Wangen"), står i Om kartan som källfel
    'allgau-bayern-usa-1945': {'area': ('zon', ALLGAU_BY, 1945, 'us', LINDAU_PUNKT), 'from': 1945, 'to': 1945, 'strict': True,
        'efter': True, 'remove': ['franska-kolonialvaldet'], 'add': ['usa']},
    'allgau-bayern-fr-1945': {'area': ('zon', ALLGAU_BY, 1945, 'fr', LINDAU_PUNKT), 'from': 1945, 'to': 1945, 'strict': True,
        'efter': True, 'remove': ['usa'], 'add': ['franska-kolonialvaldet']},
    'allgau-bayern-usa': {'area': ('zon', ALLGAU_BY, 1946, 'us', LINDAU_PUNKT), 'from': 1946, 'to': 1949, 'strict': True,
        'efter': True, 'remove': ['franska-kolonialvaldet'], 'add': ['usa']},
    'allgau-bayern-fr': {'area': ('zon', ALLGAU_BY, 1946, 'fr', LINDAU_PUNKT), 'from': 1946, 'to': 1949, 'strict': True,
        'efter': True, 'remove': ['usa'], 'add': ['franska-kolonialvaldet']},
    # och Tjeckoslovakiens sida, som Cliopatria 1947–1949 ritar också i USA och Sovjetunionen
    'tjeckoslovakien-zoner': {'area': ('ne', ['tjeckien-ne']), 'from': 1947, 'to': 1949, 'strict': True, 'efter': True,
                              'remove': ['usa', 'sovjetunionen'], 'add': []},
    # Kinshasa och Brazzaville (#1707): Kinshasa (Léopoldville) ligger på Pool Malebos södra strand och Brazzaville på andra sidan
    # floden (wp-kinshasa), och gränsen mellan de två Kongo följer Kongofloden (wp-grans-kongo). Förenklingen lade Kinshasa i
    # Kongo-Brazzaville från 1961 och utan stat 1960, och 1890–1959 i både Kongostaten eller Belgiska Kongo och Frankrike. I rutan
    # POOL_MALEBO följer floden Natural Earth: varje sida klipps ur grannarna alla år, och läggs till de stater som höll den de år
    # som Cliopatria redan har dem där (Frankrike saknas 1940–1944 i hela Franska Ekvatorialafrika, och så får det vara)
    'kongo-ne-sida': {'area': KINSHASA_SIDAN, 'from': 1880, 'strict': True, 'efter': True,
                      'remove': ['franska-kolonialvaldet', 'frankrike', 'kongo-brazzaville'], 'add': []},
    'kongo-ne-sida-belgien': {'area': KINSHASA_SIDAN, 'from': 1890, 'to': 1959, 'strict': True, 'efter': True,
                              'remove': [], 'add': ['belgiska-kongo']},
    'kongo-ne-sida-kinshasa': {'area': KINSHASA_SIDAN, 'from': 1960, 'strict': True, 'efter': True,
                               'remove': [], 'add': ['kongo-kinshasa']},
    'kongo-no-sida': {'area': BRAZZAVILLE_SIDAN, 'from': 1880, 'strict': True, 'efter': True,
                      'remove': ['belgiska-kongo', 'kongo-kinshasa'], 'add': []},
    'kongo-no-sida-frankrike': {'area': BRAZZAVILLE_SIDAN, 'from': 1895, 'to': 1939, 'strict': True, 'efter': True,
                                'remove': [], 'add': ['franska-kolonialvaldet']},
    'kongo-no-sida-frankrike-1945': {'area': BRAZZAVILLE_SIDAN, 'from': 1945, 'to': 1957, 'strict': True, 'efter': True,
                                     'remove': [], 'add': ['franska-kolonialvaldet']},
    'kongo-no-sida-femte-republiken': {'area': BRAZZAVILLE_SIDAN, 'from': 1958, 'to': 1960, 'strict': True, 'efter': True,
                                       'remove': [], 'add': ['frankrike']},
    'kongo-no-sida-brazzaville': {'area': BRAZZAVILLE_SIDAN, 'from': 1961, 'strict': True, 'efter': True,
                                  'remove': [], 'add': ['kongo-brazzaville']},
    # Newfoundland och Labrador (#1707): gick med i Kanada vid midnatt 31 mars 1949 (wp-newfoundland-and-labrador). Cliopatria
    # räknar provinsen till Kanada från 1949 men också till Brittiska imperiet till och med 1952, så Gander låg i båda. Imperiets
    # delar som ligger helt i rutan (Newfoundland och Labrador; inget annat av imperiet ligger där) tas bort från 1949, efter
    # förenklingen. Med yta räknas imperiets yta (areaKm2) utan provinsen
    'newfoundland-imperiet': {'area': ('rutor', [NEWFOUNDLAND]), 'parts': True, 'from': 1949, 'strict': True, 'efter': True,
                              'yta': True, 'remove': ['brittiska-imperiet'], 'add': []},
}

# Östafrikas kust (#1787): Cliopatrias kust från Lamu till Kilwa ligger några km inåt land jämfört med Natural Earth (Mombasa, Tanga,
# Malindi och Kilwa Kivinje ligger 2–4 km utanför och Kilwa Kisiwani cirka 13 km), och förenklingen (0,2–0,3 grader) lade orterna
# 7–20 km utanför. Längs hela kusten från Somalia till Rovuma används Natural Earths land för Kenya och Tanzania (tools/ne_omstridda.py),
# utan Unguja, Pemba och Mafia. Landen slutar vid gränserna mot Somalia och Moçambique, och rutornas kanter inåt land går genom
# gränspunkter i Natural Earth, så att kusten inte får något trappsteg (geografen, 2026-11-16). Marken går varje år till den stat som
# Cliopatria räknar den till; kustremsan som Cliopatria inte räknar till någon stat går till den stat den har längst gräns mot det
# året (kust_part). Gränsen mellan Kenya och Tanzania följer Natural Earth i rutorna: på var sin sida går Cliopatrias mark för
# grannen över gränsen (som där bara skiljer sig några km från Natural Earth) till statens egen sida (OA_KUST, "också"), så att
# gränsen inte går ut genom en rutkant (geografen, Vanga). Kusten är Natural Earths, och ingen linje dras
OA_OAR = ('rutor', [(39.17, -6.5, 39.6, -5.7), (39.55, -5.5, 39.9, -4.85), (39.58, -8.1, 39.95, -7.6)])  # Unguja, Pemba och Mafia
OA_KEN = ('ne', ['kenya-kust-ne'])
OA_TZA = ('skillnad', ('ne', ['tanzania-kust-ne']), OA_OAR)
OA_MARK = ('union', OA_KEN, OA_TZA)
# grupp: Cliopatrias poster för gruppen vid kusten
OA_INNEHAVARE = {'spanska-imperiet': ['(Spanish Empire)'], 'portugisiska-imperiet': ['(Portuguese Empire)', 'Portuguese Republic', 'Estado Novo'],
                 'oman': ['Sultanate of Oman'], 'brittiska-imperiet': ['(British Empire)'], 'tyska-riket': ['German Africa'],
                 'kenya': ['Republic of Kenya'], 'tanzania': ['Tanzania']}
# (sida, mark, grupp, från, till eller None, grupper som klipps, grupper vars mark på sidan också går till gruppen): intervallen där
# Cliopatrias gränser vid kusten är desamma (kontrollerat vid varje brytpunkt i Cliopatria 1500–2024). 1917 delar Cliopatria
# Tanzanias kust mellan Tyska riket och Brittiska imperiet längs en linje som går ut genom rutans västra kant; det året följer hela
# kusten därför förenklingen. Portugal (Moçambique) har en bit norr om Rovuma i Cliopatria 1890–1917 och 1919–1975 (Kingdom of
# Portugal och Portuguese Republic); 1918 räknar Cliopatria den till Brittiska imperiet. Kenyas och
# Tanzanias land klipps ur Portugal (1890–1975) och Moçambique (från 1976), vars förenklade gränser annars går in över Natural
# Earths gräns vid Rovuma (geografen). Kenyas sida klipps ur grannen i söder. Där den förenklade gränsen för staten på Kenyas sida
# går in över Tanzanias land väster om rutan, klipps den i stället ur staten på Tanzanias sida i rutan (OA_GRANS, oa_grans), så att
# gränsen mellan dem följer den förenklade gränsen ända fram och inte rutans kant
# Likadant vid Rovuma: Portugals bit norr om floden (som i Cliopatria) klipps ur grannarnas förenklade gränser
OA_GRANS = [('tyska-riket', 'brittiska-imperiet', 1890, 1916), ('tanzania', 'brittiska-imperiet', 1961, 1962),
            ('tanzania', 'kenya', 1963, 2024), ('tyska-riket', 'portugisiska-imperiet', 1890, 1917),
            ('brittiska-imperiet', 'portugisiska-imperiet', 1919, 1962), ('tanzania', 'portugisiska-imperiet', 1961, 1975)]
OA_KUST = [
    ('ken', OA_KEN, 'spanska-imperiet', 1595, 1639, [], []), ('ken', OA_KEN, 'portugisiska-imperiet', 1640, 1699, [], []),
    ('ken', OA_KEN, 'oman', 1744, 1813, [], []), ('ken', OA_KEN, 'oman', 1814, 1814, [], []),
    ('tza', OA_TZA, 'oman', 1744, 1813, [], []), ('tza', OA_TZA, 'oman', 1814, 1814, [], []),
    ('ken', OA_KEN, 'brittiska-imperiet', 1824, 1827, [], []),
    *[('ken', OA_KEN, 'brittiska-imperiet', a, b, ['tyska-riket'], ['tyska-riket']) for a, b in ((1890, 1894), (1895, 1914), (1915, 1915), (1916, 1916))],
    *[('tza', OA_TZA, 'tyska-riket', a, b, [], ['brittiska-imperiet']) for a, b in ((1890, 1894), (1895, 1914), (1915, 1915), (1916, 1916))],
    ('tza', OA_TZA, 'portugisiska-imperiet', 1890, 1894, [], []), ('tza', OA_TZA, 'portugisiska-imperiet', 1895, 1917, [], []),
    ('tza', OA_TZA, 'portugisiska-imperiet', 1919, 1975, [], []),
    *[(sida, mark, 'brittiska-imperiet', a, b, [], []) for sida, mark in (('ken', OA_KEN), ('tza', OA_TZA))
      for a, b in ((1918, 1918), (1919, 1940), (1941, 1959), (1960, 1960))],
    ('ken', OA_KEN, 'brittiska-imperiet', 1961, 1962, [], ['tanzania']),
    ('tza', OA_TZA, 'tanzania', 1961, None, [], ['kenya', 'brittiska-imperiet']),
    ('ken', OA_KEN, 'kenya', 1963, None, [], ['tanzania']),
    # Unguja (Zanzibar) i Brittiska imperiet 1890–1962, som i Cliopatria: förenklingen lade Zanzibar stad utanför vissa år
    ('unguja', ('ne', ['unguja-ne']), 'brittiska-imperiet', 1890, 1962, [], []),
]
DISPUTED['kust-rovuma-portugal'] = {'area': OA_MARK, 'from': 1890, 'to': 1975, 'strict': True, 'efter': True, 'dec': 5,
                                    'remove': ['portugisiska-imperiet'], 'add': []}
DISPUTED['kust-rovuma-mocambique'] = {'area': OA_MARK, 'from': 1976, 'strict': True, 'efter': True, 'dec': 5,
                                      'remove': ['mocambique'], 'add': []}
for _sida, _mark, _gid, _fran, _till, _klipp, _ocksa in OA_KUST:
    DISPUTED[f'kust-{_sida}-{_gid}-{_fran}'] = {'area': ('kust', _mark, _fran, _gid, tuple(_ocksa)), 'from': _fran, 'strict': True,
                                                 'efter': True, 'dec': 5, 'remove': _klipp, 'add': [_gid],
                                                 **({'to': _till} if _till else {})}
# Rhenlandet 1920–1929 (#1766, docs/beslut/2026-11-20-rhenlandet-1766.md): Cliopatria ritar de ockuperade zonerna som
# Frankrike, Belgien, Storbritannien och USA (som längst till och med 1929). Rhenlandet förblev tyskt (en.wikipedia
# "Occupation of the Rhineland"), så det ritas som Weimarrepubliken med republikens gräns 1930, och makterna klipps bort
# de åren. Båda görs bara efter förenklingen och bara i de delar av gränsen som området når (efter och dec), annars
# förenklas hela riket om och ändras långt från Rhen (Djibouti i Frankrike). Ytan räknas med området (yta); posterna står
# sist, eftersom ett område utan efter räknar om ytan ur gränsen. USA klipps inte: USA:s period 1916–1923 har gränsen 1916,
# så den amerikanska zonen (Bitburg, Prüm) ritades aldrig, och en delning 1920 hade ändrat USA långt från Rhen.
# Ruhrockupationen 1923–1925 ritar Cliopatria inte (Essen, Duisburg, Gelsenkirchen och Dortmund ligger i Weimar Republic
# alla år), så den behöver ingen ändring
DISPUTED['rhenlandet-weimar'] = {'area': RHENLANDET, 'from': 1920, 'to': 1929, 'strict': True, 'efter': True, 'yta': True,
                                 'dec': 3, 'remove': [], 'add': ['weimarrepubliken']}
DISPUTED['rhenlandet-ockupation'] = {'area': RHENLANDET, 'from': 1920, 'to': 1929, 'strict': True, 'efter': True, 'yta': True,
                                     'dec': 3, 'remove': ['franska-kolonialvaldet', 'belgien', 'brittiska-imperiet'],
                                     'add': []}
# och Frankrikes gräns 1920–1929 går på några ställen över Rhen in i Baden och vid Lauter; Tysklands sida av gränsen i Natural
# Earth (som gransen-weimar lägger till republiken) klipps ur Frankrike de åren, så att marken inte ritas i båda
DISPUTED['rhenlandet-baden'] = {'area': TYSKA_SIDAN, 'from': 1920, 'to': 1929, 'strict': True, 'efter': True, 'yta': True,
                                'dec': 3, 'remove': ['franska-kolonialvaldet'], 'add': []}
# Grannar som överlappar efter förenklingen (#2157, geografens mätning före v6.5.0; Cliopatria har inga sådana överlapp):
# Frankrikes kolonialvälde (förenklat med 0,3 grader) täckte hela Gambia, som Cliopatria räknar till Brittiska imperiet, och
# Ukraina och Moldavien ritade båda Tiraspol. Grannens gräns i Cliopatria klipps bort efter förenklingen och bara i de delar av
# gränsen som den når (efter och dec), så att resten av riket blir som förut. Gambias gräns är densamma alla år i Cliopatria
# (1967–2024), Moldaviens 1992–2024 och Ukrainas västra gräns 1992–2024 (bara 2024 skiljer sig, i öster); Transnistrien hör
# till Moldavien (DISPUTED['transnistrien'])
DISPUTED['gambia-frankrike'] = {'area': ('clio', 'Republic of The Gambia', 1970), 'from': 1815, 'to': 1957, 'strict': True,
                                'efter': True, 'dec': 3, 'remove': ['franska-kolonialvaldet'], 'add': []}
# Gambia i Brittiska imperiet 1885–1966 (#2157): Cliopatria räknar 98,7–100 procent av Gambias gräns till imperiet de åren
# (Basse Santa Su ligger inne från 1885), men imperiets förenklade form (0,3 grader) når inte östra Gambia, som blev utan stat när
# Frankrike klipptes bort. Gambias egen gräns i Cliopatria läggs till efter förenklingen; från 1967 är Gambia ett eget land
DISPUTED['gambia-brittiska'] = {'area': ('clio', 'Republic of The Gambia', 1970), 'from': 1885, 'to': 1966, 'strict': True,
                                'efter': True, 'dec': 3, 'remove': [], 'add': ['brittiska-imperiet']}
DISPUTED['moldavien-ukraina'] = {'area': ('union', ('clio', 'Republic of Moldova', 2000), ('ne', ['transnistrien'])), 'from': 1992,
                                 'strict': True, 'efter': True, 'dec': 3, 'remove': ['ukraina'], 'add': []}
DISPUTED['ukraina-moldavien'] = {'area': ('clio', 'Ukraine', 2000), 'from': 1992, 'strict': True, 'efter': True, 'dec': 3,
                                 'remove': ['moldavien'], 'add': []}


def oa_grans(out):
    """Klipper ut statens gräns på Kenyas sida (förenklad, som den skrivits) ur staten på Tanzanias sida, inom Tanzanias land i rutan
    (#1787). Bara de delar som når området räknas om; övriga behåller sina koordinater. Görs efter att alla grupper skrivits."""
    tza = ne_shapes()['tanzania-kust-ne'].difference(unary_union([box(*r) for r in OA_OAR[1]]))
    docs = {}
    for t, k, a, b in OA_GRANS:
        for g in (t, k):
            docs.setdefault(g, json.loads((out / f'{g}.json').read_text()))
        kp = [(q['start'], q['end'], shape(q['geometry'])) for p in docs[k]['polities'] for q in p['periods']]
        for p in docs[t]['polities']:
            for q in p['periods']:
                lo, hi = max(q['start'], a), min(q['end'], b)
                if lo > hi:
                    continue
                cut = unary_union([polygons_only(shapely.make_valid(g)) for s0, e0, g in kp if s0 <= hi and e0 >= lo]).intersection(tza)
                cut = polygons_only(cut)
                if cut.is_empty or cut.area < 1e-9:
                    continue
                g = shape(q['geometry'])
                rest = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
                hit = [polygons_only(shapely.make_valid(x)) for x in rest if x.intersects(cut)]
                rest = [x for x in rest if not x.intersects(cut)]
                ng = polygons_only(unary_union(hit).difference(cut)) if hit else Polygon()
                polys = [mapping(x)['coordinates'] for x in rest]
                if not ng.is_empty:
                    nw = valid_rounded(ng, 5)
                    polys += nw['coordinates'] if nw['type'] == 'MultiPolygon' else [nw['coordinates']]
                polys = [json.loads(json.dumps(c)) for c in polys]
                q['geometry'] = ({'type': 'Polygon', 'coordinates': polys[0]} if len(polys) == 1
                                 else {'type': 'MultiPolygon', 'coordinates': polys})
    for t in {t for t, *_ in OA_GRANS}:
        (out / f'{t}.json').write_text(json.dumps(docs[t], ensure_ascii=False, separators=(',', ':')))


def ne_shapes():
    """Områdena och länderna i tools/ne-omstridda-omraden.geojson (Natural Earth): {id: geometri}."""
    return {f['properties']['id']: shape(f['geometry']).buffer(0)
            for f in json.loads((ROOT / 'tools/ne-omstridda-omraden.geojson').read_text())['features']}


def land_10m(window):
    """Landet i Natural Earth 1:10m (data/land-10m.json, en ekvirektangulär path i pixlar) inom rutan, i grader (#1444).
    Ringarna läggs ihop med jämn-udda-regeln, som när kartan ritar pathen."""
    doc = json.loads((ROOT / 'data/land-10m.json').read_text())
    w, h = doc['width'], doc['height']
    env, acc, ring = box(*window), Polygon(), []

    def close(r):
        nonlocal acc
        if len(r) > 2:
            p = Polygon(r)
            if box(*p.bounds).intersects(env):
                acc = acc.symmetric_difference(polygons_only(shapely.make_valid(p)))
    for cmd, xs, ys in re.findall(r'([MLZ])(?:(-?[\d.]+),(-?[\d.]+))?', doc['path']):
        if cmd in 'MZ':
            close(ring)
            ring = []
        if cmd in 'ML':
            ring.append((float(xs) / w * 360 - 180, 90 - float(ys) / h * 180))
    close(ring)
    return polygons_only(acc.intersection(env))


_KUST_HAV = {}


def kust_hav(gid):
    """Havet i gruppens ruta i KUST_KLIPP: rutan minus landet med KUST_MARGINAL grader runt (#1444)."""
    if gid not in _KUST_HAV:
        ruta = KUST_KLIPP[gid]
        pad = KUST_MARGINAL + 0.1
        land = land_10m((ruta[0] - pad, ruta[1] - pad, ruta[2] + pad, ruta[3] + pad))
        mask = land.buffer(KUST_MARGINAL, quad_segs=4).simplify(KUST_FORENKLA)
        _KUST_HAV[gid] = polygons_only(box(*ruta).difference(mask))
    return _KUST_HAV[gid]


def klipp_kust(q, gid):
    """Klipper bort havet (kust_hav) ur periodens gräns, bara i de delar som havet når (#1444). Namnets plats flyttas bara om den
    hamnar i havet."""
    sea = kust_hav(gid)
    g = shape(q['geometry'])
    parts = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    rest = [x for x in parts if not x.intersects(sea)]
    hit = [polygons_only(shapely.make_valid(x)) for x in parts if x.intersects(sea)]
    if not hit:
        return
    ng = polygons_only(unary_union(hit).difference(sea))
    new = [x for x in getattr(ng, 'geoms', [ng]) if not x.is_empty and x.area >= KUST_REST]
    polys = [mapping(x)['coordinates'] for x in rest]
    if new:
        nw = valid_rounded(unary_union(new), KUST_DEC)
        polys += nw['coordinates'] if nw['type'] == 'MultiPolygon' else [nw['coordinates']]
    polys = [json.loads(json.dumps(c)) for c in polys]
    q['geometry'] = ({'type': 'Polygon', 'coordinates': polys[0]} if len(polys) == 1
                     else {'type': 'MultiPolygon', 'coordinates': polys})
    g = shape(q['geometry'])
    if not g.buffer(0).contains(shapely.Point(q['label'])):
        c = (max(g.geoms, key=lambda x: x.area) if g.geom_type == 'MultiPolygon' else g).buffer(0).representative_point()
        q['label'] = [round(c.x, 1), round(c.y, 1)]


def holder_part(land, wrong, y, holder, others, by_name):
    """Den del av land (Natural Earth) som Cliopatria räknar till holder år y (#1781).

    Alla Cliopatria-poster med namnen räknas (till exempel både 'Vichy France' och '(Vichy France)'). Land som Cliopatria i
    stället räknar till grannen wrong (källfel: fransk mark i Schweiz 1940–1944) delas inte: varje sammanhängande del går till
    den innehavare den har längst gräns mot i Cliopatria, bland holder och others, så att ingen ny linje dras genom den."""
    def union(names):
        names = [names] if isinstance(names, str) else names
        return unary_union([shape(f['geometry']).buffer(0) for n in names for f in by_name.get(n, [])
                            if f['properties']['FromYear'] <= y <= f['properties']['ToYear']])
    own = union(holder)
    rest = [union(n) for n in others]
    out = land.intersection(own)
    strip = polygons_only(land.intersection(union(wrong)).difference(own))
    for p in getattr(strip, 'geoms', [strip]):
        if p.is_empty:
            continue
        edge = p.buffer(0.002)
        mine = edge.intersection(own).area
        if mine > 0 and all(mine >= edge.intersection(r).area for r in rest):
            out = out.union(p)
    return out


_OA_CACHE = {}
OA_REF = 2024  # året vars stater i Cliopatria täcker hela fastlandet i rutorna (Kenya, Tanzania)


def kust_part(land, y, gid, by_name, also=()):
    """Den del av land (Natural Earths kust i en ruta) som går till gruppen gid år y (#1787).

    Land som Cliopatria räknar till gruppens poster (OA_INNEHAVARE) det året går till gruppen. Kustremsan, det land som ligger
    utanför både statens gräns det året och Cliopatrias kust år OA_REF (då Kenya och Tanzania täcker hela fastlandet), delas
    inte: varje sammanhängande del går till gruppen om den har längre gräns mot gruppen än mot varje annan stat och mot land
    utan stat det året, som i holder_part. Inlandet som Cliopatria lämnar utan stat (före kolonialtiden) fylls alltså inte, och
    kustremsan framför det inte heller."""
    key = (land.wkb, id(by_name))
    if key not in _OA_CACHE:
        env = box(*land.buffer(0.3).bounds)
        feats = [(f['properties']['Name'], f['properties']['FromYear'], f['properties']['ToYear'],
                  shape(f['geometry']).buffer(0).intersection(env))
                 for fs in by_name.values() for f in fs if box(*shape(f['geometry']).bounds).intersects(env)]
        feats = [x for x in feats if not x[3].is_empty]
        _OA_CACHE[key] = (feats, unary_union([g for _n, a, b, g in feats if a <= OA_REF <= b]))
    feats, ref = _OA_CACHE[key]
    now = {}
    for n, a, b, g in feats:
        if a <= y <= b:
            now[n] = unary_union([now[n], g]) if n in now else g
    names = OA_INNEHAVARE[gid] + [n for g in also for n in OA_INNEHAVARE[g]]  # also: grannens mark på samma sida
    own = unary_union([now[n] for n in names if n in now])
    out = polygons_only(land.intersection(own))
    taken = unary_union(list(now.values())) if now else Polygon()
    remsa = polygons_only(land.difference(taken).difference(ref))
    # land utan stat det året; smala remsor (under cirka 2 * SLIVER grader breda) räknas inte, eftersom de bara är skillnaden
    # mellan hur olika poster i Cliopatria ritar samma kust
    utan = polygons_only(land.intersection(ref).difference(taken)).buffer(-SLIVER).buffer(SLIVER)
    for p in getattr(remsa, 'geoms', [remsa]):
        if p.is_empty:
            continue
        edge = p.buffer(0.002)
        mine = edge.intersection(own).area
        if mine > 0 and mine >= edge.intersection(utan).area and all(mine >= edge.intersection(g).area
                                                                       for n, g in now.items() if n not in names):
            out = out.union(p)
    return polygons_only(out)


def zone_part(land, y, side, anchor, by_name):
    """Den franska ('fr') eller amerikanska ('us') delen av land år y, längs Cliopatrias linje mellan zonerna (#1781).

    Fransk är land i Cliopatrias Fjärde republik (med anchor bara de sammanhängande delar som innehåller punkten), amerikansk land
    i Cliopatrias USA utom den franska delen. Resten (där Cliopatrias gränser inte når fram eller där en annan stat ligger över
    marken) delas inte: varje sammanhängande del går till den zon den har längst gräns mot, så att ingen ny linje dras."""
    def union(name):
        return unary_union([shape(f['geometry']).buffer(0) for f in by_name.get(name, [])
                            if f['properties']['FromYear'] <= y <= f['properties']['ToYear']])
    fr = polygons_only(land.intersection(union('French Fourth Republic')))
    if anchor is not None:
        pt = shapely.Point(anchor)
        fr = unary_union([p for p in getattr(fr, 'geoms', [fr]) if not p.is_empty and p.buffer(0.001).contains(pt)])
    us = polygons_only(land.intersection(union('United States of America')).difference(fr))
    rest = polygons_only(land.difference(fr).difference(us))
    add_fr, add_us = [fr], [us]
    for p in getattr(rest, 'geoms', [rest]):
        if p.is_empty:
            continue
        edge = p.buffer(0.002)
        (add_fr if edge.intersection(fr).area > edge.intersection(us).area else add_us).append(p)
    return unary_union(add_fr if side == 'fr' else add_us)


def disputed_areas(by_name):
    """Områdena i DISPUTED som geometrier: {namn: geometri}."""
    def at(name, y):
        for f in by_name.get(name, []):
            if f['properties']['FromYear'] <= y <= f['properties']['ToYear']:
                return shape(f['geometry']).buffer(0)
        raise SystemExit(f'DISPUTED: {name} saknas år {y} i Cliopatria')
    ne = ne_shapes()
    def area(a):
        if a[0] == 'clio':  # en stats egen gräns i Cliopatria ett visst år (#1332)
            return at(a[1], a[2])
        if a[0] == 'ne':
            return unary_union([ne[i] for i in a[1]])
        if a[0] == 'geojson':  # alla områden i en GeoJSON-fil i repot (Västberlin, #1731)
            return unary_union([shape(f['geometry']).buffer(0) for f in json.loads((ROOT / a[1]).read_text())['features']])
        if a[0] == 'clio-union':  # flera staters gränser i Cliopatria, var och en ett visst år (#1746)
            return unary_union([at(n, y) for n, y in a[1]])
        if a[0] == 'snitt':  # det som två områden har gemensamt (#1750)
            return area(a[1]).intersection(area(a[2]))
        if a[0] == 'skillnad':  # ett område minus ett annat (Östberlin, #1731)
            return area(a[1]).difference(area(a[2]))
        if a[0] == 'rutor':  # rutor (väst, syd, öst, nord), för källfel med 'parts' (#1706)
            return unary_union([box(*r) for r in a[1]])
        if a[0] == 'forenklad':  # en stats gräns ett visst år, förenklad och avrundad som kartans gräns (TOL, en decimal; #1469)
            g = at(a[1], a[2]).simplify(TOL, preserve_topology=True)
            return shape({'type': mapping(g)['type'], 'coordinates': rnd(mapping(g)['coordinates'])}).buffer(0)
        if a[0] == 'hela-delar':  # (#1797) de delar av ett område som ligger helt i ett annat (rutan klipper ingen del)
            inner, outer = area(a[1]), area(a[2])
            return unary_union([p for p in getattr(inner, 'geoms', [inner]) if p.within(outer)])
        if a[0] == 'union':  # flera områden tillsammans (#1469)
            return unary_union([area(x) for x in a[1:]])
        if a[0] == 'ne-snitt':  # ett land i Natural Earth snittat med en Cliopatria-post ett visst år
            return ne[a[1]].intersection(at(*a[2]))
        if a[0] == 'zon':  # (#1781) ('zon', mark, år, 'fr' eller 'us', punkt som den franska delen ska innehålla eller None)
            return zone_part(area(a[1]), a[2], a[3], a[4], by_name)
        if a[0] == 'innehavare':  # (#1781) ('innehavare', mark, felaktig granne, år, innehavare, [andra innehavare])
            return holder_part(area(a[1]), a[2], a[3], a[4], a[5], by_name)
        if a[0] == 'kust':  # (#1787) ('kust', mark, år, grupp): Natural Earths kustmark som Cliopatria räknar till gruppen det året
            return kust_part(area(a[1]), a[2], a[3], by_name, a[4] if len(a) > 4 else ())
        return at(*a[0]).difference(at(*a[1]))
    return {k: area(d['area']) for k, d in DISPUTED.items()}


def apply_disputed(items, gid, areas):
    """Klipper bort eller lägger till områdena i DISPUTED i en dels perioder (start, slut, geometri, yta)."""
    for key, d in DISPUTED.items():
        op = 'remove' if gid in d['remove'] else 'add' if gid in d['add'] else None
        if not op:
            continue
        out = []
        last = d.get('to', 9999)  # to: sista året (ockupation och inbördeskrig, #1332); annars gäller det för alltid
        for a, b, g, ar in items:
            cuts = sorted({a, b + 1} | {c for c in (d['from'], last + 1) if a < c <= b})
            for s, e in ((s, e - 1) for s, e in zip(cuts, cuts[1:])):
                # efter (#1755): området klipps eller läggs till bara efter förenklingen (med strict), så att en liten, lokal
                # rättning inte ändrar hur resten av gränsen förenklas. Perioderna delas ändå vid årtalen; ytan (areaKm2)
                # räknas utan området
                if s < d['from'] or s > last or d.get('efter'):
                    # yta (#1499): ytan räknas ändå med området, när det är en stor del av riket (Hainan i Taiwan)
                    if d.get('efter') and d.get('yta') and d['from'] <= s <= last:
                        ar = ar - km2(g.intersection(areas[key])) if op == 'remove' else ar + km2(areas[key].difference(g))
                    out.append((s, e, g, ar))
                    continue
                if op == 'remove' and d.get('parts'):
                    ng = drop_parts_within(g, areas[key])
                else:
                    ng = g.difference(areas[key]) if op == 'remove' else unary_union([g, areas[key]])
                out.append((s, e, ng, km2(ng)))
        items = out
    return items


def polygons_only(g):
    """Bara polygonerna i en geometri (en differens kan ge en GeometryCollection med linjer och punkter, #1730)."""
    if g.geom_type in ('Polygon', 'MultiPolygon'):
        return g
    parts = [x for x in getattr(g, 'geoms', []) if x.geom_type in ('Polygon', 'MultiPolygon')]
    return unary_union(parts) if parts else Polygon()


def valid_rounded(g, nd):
    """Geometrin som GeoJSON avrundad till nd decimaler. Blir den ogiltig av klippningen eller avrundningen görs den giltig
    och avrundas igen (#1750)."""
    geo = {'type': mapping(g)['type'], 'coordinates': rnd(mapping(g)['coordinates'], nd)}
    for _ in range(3):
        if shape(geo).is_valid:
            break
        # make_valid behåller ytan (buffer(0) kan tappa halva en polygon som korsar sig själv)
        g = polygons_only(shapely.make_valid(shape(geo)))
        geo = {'type': mapping(g)['type'], 'coordinates': rnd(mapping(g)['coordinates'], nd)}
    return geo


def drop_flat_holes(geo):
    """GeoJSON-geometrin utan de inre ringar (hål) som avrundningen har gjort ytlösa (#2903). En sådan ring gör polygonen
    ogiltig men syns inte; den togs förut bort för hand i datan (Karamanlidynastin 1796–1835), så att en omkörning inte gav
    samma fil. Ytterringen och övriga hål behåller sina koordinater."""
    def flat(r):
        return abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(r, r[1:]))) < 1e-12  # en ring med yta har minst 1e-10 med fem decimaler

    def fix(poly):
        return poly[:1] + [r for r in poly[1:] if not flat(r)]
    c = geo['coordinates']
    return {'type': geo['type'], 'coordinates': fix(c) if geo['type'] == 'Polygon' else [fix(x) for x in c]}


def add_parts(q, parts):
    """Lägger delarna (GeoJSON-polygoners koordinater) sist i periodens geometri och deras yta i areaKm2 (#2915). Övriga delar
    behåller sina koordinater."""
    g = q['geometry']
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    q['geometry'] = {'type': 'MultiPolygon', 'coordinates': polys + [json.loads(json.dumps(c)) for c in parts]}
    q['areaKm2'] += round(sum(km2(Polygon(c[0], c[1:])) for c in parts))


def drop_parts_within(g, area):
    """g utan de delar av en multipolygon som ligger helt inne i area (källfel, #1706). Övriga delar är oförändrade."""
    parts = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    keep = [q for q in parts if not q.within(area)]
    if not keep:
        return Polygon()
    return MultiPolygon(keep) if len(keep) > 1 else keep[0]


def cut_parts(g, cut):
    """g minus cut, där bara de delar av en multipolygon som skär cut klipps. De andra delarna behåller sina
    ringar oförändrade, så att förenklingen efteråt blir densamma som förut (Själland när Island klipps bort, #1381)."""
    parts = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    keep = [q for q in parts if not q.intersects(cut)]
    hit = [q.difference(cut) for q in parts if q.intersects(cut)]
    hit = [x for h in hit for x in (h.geoms if hasattr(h, 'geoms') else [h]) if x.geom_type == 'Polygon' and not x.is_empty]
    out = keep + hit
    if not out:
        return Polygon()
    return MultiPolygon(out) if len(out) > 1 else out[0]


def minus_others(items, names, by_name, keep_west_of=None):
    """Klipper bort andra Cliopatria-stater (names) ur en dels perioder de år de finns (#644). Cliopatria räknar ibland
    ett område både till en stat och till dess forna kolonialmakt, till exempel Algeriet och Djibouti till Femte franska
    republiken 1961–2023. Perioderna delas där någon av staterna börjar eller slutar."""
    # Ett namn kan vara (namn, från år): då klipps staten bara bort från det året. (namn, från år, till år) klipper bara
    # till och med till år, så att perioderna efter det inte räknas om (Kingdom of Iceland ur Danmark 1918–1921, #1381)
    pairs = [(n, None) if isinstance(n, str) else tuple(n[:2]) for n in names]
    last = {n[0]: n[2] for n in names if not isinstance(n, str) and len(n) > 2}
    feats = [f for n, y in pairs for f in by_name.get(n, []) if (y is None or f['properties']['ToYear'] >= y)
             and f['properties']['FromYear'] <= last.get(n, 9999)]
    first = {n: y for n, y in pairs}
    start = lambda f: max(f['properties']['FromYear'], first[f['properties']['Name']] or f['properties']['FromYear'])
    end = lambda f: min(f['properties']['ToYear'], last.get(f['properties']['Name'], 9999))
    out = []
    for a, b, g, ar in items:
        cuts = sorted({a, b + 1} | {c for f in feats for c in (start(f), end(f) + 1) if a < c <= b})
        for s, e in zip(cuts, cuts[1:]):
            on = [shape(f['geometry']).buffer(0) for f in feats if start(f) <= s <= end(f)]
            if on:
                # Med (namn, från, till) klipps bara de delar som träffas (cut_parts, #1381); övriga minus som förut
                ng = cut_parts(g, unary_union(on)) if last else g.difference(unary_union(on))
                # keep_west_of (längdgrad): av det som klippningen lämnar behålls bara delar vars mitt ligger väster om den. Öster om
                # den blir bara remsor kvar där två Cliopatria-gränser inte är ritade exakt lika, inget eget område (Norge ur
                # Nordsjöväldet 1028–1039: kvar blir norra och västra Skottland och öarna, men inte remsor vid norska kusten, #1602)
                # keep_west_of = (längdgrad, namn): gäller bara de år någon av de namngivna staterna klipps (#1742), så att
                # andra minus samma grupp inte tar bort fastlandet
                kw = keep_west_of[0] if keep_west_of and any(f['properties']['Name'] in keep_west_of[1] for f in feats
                                                             if start(f) <= s <= end(f)) else None
                if kw is not None and not ng.is_empty:
                    parts = [q for q in (ng.geoms if hasattr(ng, 'geoms') else [ng])
                             if q.geom_type == 'Polygon' and q.centroid.x < kw]
                    ng = MultiPolygon(parts) if len(parts) > 1 else (parts[0] if parts else Polygon())
                out.append((s, e - 1, ng, km2(ng)))
            else:
                out.append((s, e - 1, g, ar))
    return out


def fixed_area(by_name, terms):
    """Ett område ur Cliopatria-poster ett visst år (minusAt och addAt, #2976). terms = [(namn, år)] eller
    [(namn, år, namn2, år2)], det senare posten namn år minus posten namn2 år2; termerna slås ihop. Används där ett område
    (till exempel Västpreussen, som kom till Preussen 1772) inte har någon egen post i Cliopatria men är skillnaden mellan två
    års gränser för samma stat."""
    def at(name, y):
        f = next((f for f in by_name.get(name, []) if f['properties']['FromYear'] <= y <= f['properties']['ToYear']), None)
        if f is None:
            raise SystemExit(f'fixed_area: {name} saknas år {y} i Cliopatria')
        return shape(f['geometry']).buffer(0)
    parts = []
    for t in terms:
        g = at(t[0], t[1])
        if len(t) == 4:
            g = g.difference(at(t[2], t[3]))
        parts.append(g)
    return unary_union(parts)


def in_spans(periods, spans):
    """Perioderna (start, slut, geometri, yta) delade vid spannens kanter, med bara de delar som ligger inom spannen (från, till)."""
    out = []
    for a, b, g, ar in periods:
        for s0, e0 in spans:
            if b >= s0 and a <= e0:
                out.append((max(a, s0), min(b, e0), g, ar))
    return sorted(out, key=lambda q: q[0])


def minus_fixed(base, specs, by_name):
    """Klipper bort ett område ur Cliopatria (fixed_area) ur en dels perioder bara under spannen (minusAt, #2976).
    specs = [([(från, till), ...], terms)]. Rester under 1 000 km2 inom 0,3 grader från det bortklippta är ytor där två
    Cliopatria-gränser inte är ritade exakt lika (Masuren öster om Hertigdömet Preussens gräns), inget eget område, och tas bort."""
    for spans, terms in specs:
        cut = fixed_area(by_name, terms)
        near = cut.buffer(0.3)
        out = []
        for a, b, g, ar in base:
            # delarna utanför spannen behåller sin gräns
            edges = sorted({a, b + 1} | {x for s0, e0 in spans for x in (s0, e0 + 1) if a < x <= b})
            for x, y in zip(edges, edges[1:]):
                if any(s0 <= x and y - 1 <= e0 for s0, e0 in spans):
                    ng = g.difference(cut)
                    parts = [q for q in (ng.geoms if hasattr(ng, 'geoms') else [ng])
                             if q.geom_type == 'Polygon' and not (km2(q) < 1000 and near.contains(q.representative_point()))]
                    ng = unary_union(parts) if parts else Polygon()
                    out.append((x, y - 1, ng, km2(ng)))
                else:
                    out.append((x, y - 1, g, ar))
        base = out
    return base


def add_fixed(base, specs, by_name):
    """Lägger till områden ur andra Cliopatria-poster som egna perioder, ihopslagna med delens egen gräns de år båda finns
    (addAt, #2976). specs = [(namn, [(från, till), ...], terms eller None)]: posten namn (hela, eller bara snittet med
    fixed_area(terms)) de år den finns inom spannen. Perioderna delas där någon börjar eller slutar."""
    pieces = []
    for name, spans, terms in specs:
        cut = fixed_area(by_name, terms) if terms else None
        src = [(f['properties']['FromYear'], f['properties']['ToYear'], shape(f['geometry']).buffer(0), f['properties']['Area'])
               for f in by_name.get(name, [])]
        for a, b, g, ar in in_spans(src, spans):
            if cut is not None:
                g = g.intersection(cut)
                g = unary_union([q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon'] or [Polygon()])
                ar = km2(g)
            if not g.is_empty:
                pieces.append((a, b, g, ar))
    allp = base + pieces
    cuts = sorted({a for a, b, g, ar in allp} | {b + 1 for a, b, g, ar in allp})
    out = []
    for x, y in zip(cuts, cuts[1:]):
        on = [(g, ar) for a, b, g, ar in allp if a <= x <= b]
        if on:
            u = unary_union([g for g, ar in on])
            out.append((x, y - 1, u, km2(u)))
    return out


def fill_periods(items, fills, by_name):
    """Ersätter en dels perioder åren a–b med statens egen gräns i Cliopatria ett annat år (fill, #1332).

    Används där Cliopatria ritar en ockupationsmakt eller en part i ett inbördeskrig i stället för den internationellt
    erkända staten (docs/beslut/2026-11-13-ockupation-och-inbordeskrig.md), eller saknar en post för staten några år.
    fills = [(a, b, (Cliopatria-namn, år))]. Gränsen hämtas bara ur samma stats post, och bara där Cliopatrias gräns
    för staten är densamma före och efter (se docs/omstridda-granser.md, "Ockupation och inbördeskrig")."""
    for a, b, (name, year) in fills:
        src = next((f for f in by_name.get(name, []) if f['properties']['FromYear'] <= year <= f['properties']['ToYear']), None)
        if src is None:
            raise SystemExit(f'fill: {name} saknas år {year} i Cliopatria')
        g = shape(src['geometry']).buffer(0)
        out = []
        for s, e, gg, ar in items:
            if e < a or s > b:
                out.append((s, e, gg, ar))
                continue
            if s < a:
                out.append((s, a - 1, gg, ar))
            if e > b:
                out.append((b + 1, e, gg, ar))
        items = sorted(out + [(a, b, g, src['properties']['Area'])], key=lambda q: q[0])  # Cliopatrias yta för gränsen
    return items


def km2(g):
    """Ytan i km2 på en sfär (Lamberts ytriktiga cylinderprojektion)."""
    r = 6371.0088
    return shapely.transform(g, lambda c: np.column_stack([np.radians(c[:, 0]) * r, np.sin(np.radians(c[:, 1])) * r])).area


def extend(by_name, ext):
    """Bygger om rikets perioder efter ext['after'] enligt EXTEND och returnerar rikets nya lista med poster."""
    def at(name, y):
        for f in by_name.get(name, []):
            if f['properties']['FromYear'] <= y <= f['properties']['ToYear']:
                return shape(f['geometry']).buffer(0)
        return None
    after = ext['after']
    own = by_name[ext['polity']]
    border = at(*ext['border'])
    for name, y in ext['outside']:
        border = border.difference(at(name, y))
    end = max(f['properties']['ToYear'] for f in own)
    # Ett nytt spann börjar varje gång något av rikena i listan ändras
    cuts = {after + 1}
    for name in [ext['polity']] + [a[0] for a in ext['add']] + [r[0] for r in ext['remove']]:
        for f in by_name.get(name, []):
            cuts |= {f['properties']['FromYear'], f['properties']['ToYear'] + 1}
    cuts |= {a[1] for a in ext['add'] if a[1]} | {a[2] + 1 for a in ext['add'] if a[2]} | {r[1] for r in ext['remove']}
    cuts = sorted(c for c in cuts if after < c <= end) + [end + 1]
    out = [f for f in own if f['properties']['ToYear'] <= after]
    props = own[0]['properties']
    for s, e in zip(cuts, cuts[1:]):
        parts = [at(ext['polity'], s)]
        parts += [at(name, s) for name, a, b in ext['add'] if (a is None or a <= s) and (b is None or s <= b)]
        g = unary_union([p for p in parts if p is not None]).intersection(border)
        for name, y in ext['remove']:
            if s >= y and at(name, s) is not None:
                g = g.difference(at(name, s))
        out.append({'properties': {**props, 'FromYear': s, 'ToYear': e - 1, 'Area': km2(g)}, 'geometry': mapping(g)})
    return out


# Koordinaterna avrundas till 0.1 grad, utom för små länder där gränsen annars hamnar fel (#644)
# tyskland och nederlanderna med två decimaler: Selfkant och Elten är cirka 0,1 grad breda (#1730); polen med två
# decimaler, annars hamnar Słubice och Zgorzelec vid Oder–Neisse utanför Polen (#1750)
DECIMALS = {'israel': 2, 'palestina': 2, 'osttyskland': 2, 'vasttyskland': 2, 'tyskland': 2, 'nederlanderna': 2, 'polen': 2, 'fria-staden-danzig': 2, **{g: 3 for g in SMALL_STATES},
            'chimor': 2, 'purepecha': 2, 'inkariket': 2,  # #556
            'aztekriket': 2, 'texcoco': 2,  # #1443
            'oyoriket': 2, 'ashantiriket': 2, 'gronland-koloni': 2, 'danska-indien': 3, 'danska-guldkusten': 3,
            'republiken-venedig': 2}  # #1388; Venedig: omgång 10, #1331


# Grupper vars avrundade gräns görs giltig med valid_rounded (make_valid), eftersom förenklingen och avrundningen annars ger
# en gräns som korsar sig själv. Bara de här grupperna, så att övriga rikens filer blir exakt som förut: Aragoniska kronan
# vid norra Sicilien (15,4° Ö 38,2° N) 1450–1458 och från 1507 (#645, geografens granskning av PR #2037)
MAKE_VALID = {'aragoniska-kronan', 'zayyaniderna', 'vandalriket'}  # zayyaniderna: ett litet hål 1519–1520, vandalriket: 490–522; degenererade vid avrundningen till 0,1 grad

# Tjukotkas östra del, öster om datumgränsen (#2032, #2915): Cliopatrias polygon för Ryssland 1917–1921 slutar vid 180°, så de
# två delarna (fastlandet till Kap Dezjnjov och Wrangelöns östra del) lades till för hand ur Natural Earth i #2570 (källan
# natural-earth-countries: 1:50m admin 0 via world-atlas 2.0.2, public domain). Koordinaterna är de som ligger i datan, redan
# förenklade och avrundade till 0,1 grad, och läggs till sist i varje period efter allt annat, med sin yta (km2) i areaKm2, så att
# en omkörning ger samma fil. Det är dagens gräns och inte Cliopatrias (rikets mapNote säger det)
ANTIMERIDIAN_PARTS = {'ryssland-1917-1921': [
    [[[-180.0,69.0],[-178.9,68.8],[-178.5,68.6],[-178.8,68.7],[-178.7,68.5],[-178.1,68.4],[-178.0,68.3],[-178.1,68.3],[-177.8,68.3],[-178.4,68.6],[-177.5,68.3],[-177.6,68.2],[-177.6,68.2],[-177.3,68.2],[-175.3,67.7],[-175.2,67.5],[-175.4,67.4],[-175.0,67.4],[-174.8,67.3],[-174.9,67.1],[-174.8,66.9],[-174.8,66.8],[-174.9,66.6],[-174.5,66.5],[-174.4,66.3],[-174.1,66.5],[-174.0,66.4],[-174.1,66.2],[-173.8,66.4],[-174.2,66.6],[-174.2,66.6],[-174.0,66.8],[-174.1,66.9],[-174.6,67.1],[-173.7,67.1],[-173.2,67.1],[-173.3,66.9],[-173.3,66.8],[-173.3,66.8],[-173.2,66.9],[-173.2,67.0],[-173.2,67.0],[-172.5,67.0],[-173.0,67.1],[-171.8,66.9],[-170.5,66.3],[-170.6,66.2],[-170.3,66.3],[-170.2,66.2],[-170.2,66.2],[-169.8,66.1],[-169.7,66.1],[-170.4,65.9],[-170.5,65.9],[-170.6,65.7],[-170.7,65.6],[-171.4,65.8],[-171.1,65.5],[-171.2,65.5],[-171.9,65.5],[-172.4,65.7],[-172.8,65.7],[-172.3,65.5],[-172.4,65.5],[-172.2,65.4],[-172.3,65.3],[-172.7,65.2],[-172.3,65.2],[-172.2,65.0],[-172.6,64.9],[-173.1,64.8],[-172.8,64.8],[-172.9,64.7],[-172.9,64.6],[-172.5,64.5],[-172.4,64.4],[-172.7,64.4],[-172.9,64.5],[-173.0,64.3],[-173.2,64.3],[-173.4,64.3],[-173.3,64.5],[-173.6,64.4],[-173.7,64.4],[-174.6,64.7],[-175.4,64.8],[-175.8,65.0],[-175.9,65.3],[-176.1,65.5],[-177.1,65.6],[-177.5,65.5],[-178.4,65.5],[-178.5,65.6],[-178.5,65.7],[-178.8,65.9],[-178.9,66.0],[-178.8,66.0],[-178.5,66.4],[-178.9,66.2],[-179.1,66.2],[-179.1,66.4],[-179.3,66.3],[-179.3,66.2],[-179.7,66.2],[-179.8,65.9],[-179.7,65.8],[-179.4,65.6],[-179.3,65.5],[-179.7,65.2],[-180.0,65.1],[-180.0,69.0]]],
    [[[-180.0,71.5],[-179.1,71.6],[-178.3,71.5],[-177.5,71.2],[-177.8,71.1],[-179.5,70.9],[-180.0,71.0],[-180.0,71.5]]],
]}

# Tyska förbunden (#2976): Hamburg (cirka 1 500 km2, medlem i förbundet) ska stå kvar i polygonen vid förenklingen; med 0,2 grader föll Rådhuset utanför 1864–1865
OVERRIDES['tyska-forbunden'] = (0.1, MERGE, MIN_AREA)
MAKE_VALID.add('republiken-venedig')  # små hål i lagunen blir degenererade vid avrundningen till 0,1 grad (omgång 10, #1331)
MAKE_VALID.update(('nedre-egypten', 'tidig-dynastisk-tid'))  # spik med noll bredd efter förenklingen gav självskärande ring (omgång 16, #1331)
OVERRIDES['sumer'] = (0.05, 0.02, 0.02)  # perioden 2100–2001 f.Kr. blev för stor över havet vid toleransen 0,2 (omgång 15, #1331)
DECIMALS['sumer'] = 2
# Antiken omgång 8 (#646, geografens granskning): små ytor blev grova vid toleransen 0,2 (Minoiska kulturen en tunn triangel)
for _g in ('minoiska-kulturen', 'avanti', 'matsya', 'burgundernas-kungarike', 'vastra-chu'):
    OVERRIDES[_g] = (0.05, MERGE, MIN_AREA)
    DECIMALS[_g] = 2
MAKE_VALID.add('grekiska-stadsstater')  # 32 perioder med självskärande ringar efter förenklingen (antiken omgång 2, #646)
MAKE_VALID.add('staten-han')  # tre perioder 337–231 f.Kr. med självskärande ringar efter förenklingen (antiken omgång 3, #646)
MAKE_VALID.add('staten-zhao')  # två perioder blir ogiltiga vid avrundningen till 0,1 grad (omgång 14, #1331)
MAKE_VALID.add('norra-qidynastin')  # 555–560: en inre ring med för få punkter efter avrundningen till 0,1 grad (medeltiden omgång 3, #645)
MAKE_VALID.add('trettionde-dynastin')  # självskärande ring vid Syrtenbukten efter förenklingen (antiken omgång 5, #646)
MAKE_VALID.add('maukharidynastin')  # 555–611: en spets utan yta vid 88,2° Ö 22,1° N efter förenklingen gör polygonen ogiltig (medeltiden omgång 4, #645)
MAKE_VALID.add('kungariket-sicilien')  # 1139–1278: självskärande ring vid Messinasundet efter förenklingen (geografens granskning, medeltiden omgång 6, #645)
MAKE_VALID.add('khadgadynastin')  # 656–704: självskärande ring vid 88,2° Ö 22,1° N efter förenklingen (medeltiden omgång 7, #645)
# Medeltiden omgång 8 (#645, geografens granskning): finare form för små ytor, som antiken omgång 8 (#646)
for _g in ('karantanien', 'furstendomet-kroatien', 'kungariket-vaspurakan', 'kungariket-kediri', 'ledynastin', 'taifan-toledo'):
    OVERRIDES[_g] = (0.05, MERGE, MIN_AREA)
    DECIMALS[_g] = 2
# Täckningsluckor omgång 9 (#2904): finare form för små ytor (21 000–89 000 km² under någon period; Sayyiderna efter geografens granskning), som omgång 8
# Täckningsluckor i Afrika och Amerika (#2917): de små kulturområdena (5 000–65 000 km2) blev grova vid toleransen 0,2
for _g in ('baekje', 'singhasari', 'sayyiderna', 'zirider', 'stormahren', 'danishmenderna', 'lilla-armenien', 'teotihuacan', 'tolteker', 'klassisk-veracruzkultur', 'anasazikulturen'):
    OVERRIDES[_g] = (0.05, MERGE, MIN_AREA)
    DECIMALS[_g] = 2
# Stadsstater och förbund (#2971): små ytor (2 000–12 000 km²) blir grova vid toleransen 0,2, som i omgång 8
for _g in ('aitoliska-forbundet', 'achaiska-forbundet', 'peloponnesiska-forbundet', 'andra-atenska-forbundet', 'malla', 'vajji'):
    OVERRIDES[_g] = (0.05, MERGE, MIN_AREA)
    DECIMALS[_g] = 2
# Sikhkonfederationen (#2990): 3 000–6 000 km² 1800–1806, som stadsstaterna ovan
OVERRIDES['sikhkonfederationen'] = (0.05, MERGE, MIN_AREA)
DECIMALS['sikhkonfederationen'] = 2
# Kustriken klipps mot land (#1444, pilot, docs/beslut/2026-11-26-kustriken-klipps-mot-land.md). Cliopatrias ytor är grova, och för
# små kustriken på fastland ligger en stor del i havet (docs/granskningar/2026-11-23-rikesytor-i-havet-1444.md). I rutan (väst, syd,
# öst, nord) klipps havet bort efter förenklingen: allt som ligger längre än KUST_MARGINAL grader från land i Natural Earth 1:10m
# (data/land-10m.json, public domain). Marginalen gör att kuststäder, hamnar, flodmynningar och småöar nära kusten står kvar.
# Bara de delar av gränsen som havet når räknas om (avrundade till KUST_DEC decimaler); övriga delar och allt utanför rutan behåller
# sina koordinater. Perioderna, namnets plats (om den inte hamnar i havet) och areaKm2 (Cliopatrias yta) ändras inte.
# Ö-stater och skärgårdsriken klipps inte. Omans ruta omfattar bara Arabiska halvön och Hormuzsundet: Östafrikas kust följer
# redan Natural Earth (#1787), och Gwadar ligger utanför
KUST_KLIPP = {'chimor': (-82.5, -13.0, -75.5, -2.0), 'dal-riata': (-8.0, 53.5, -1.0, 60.0),
              'almoravider': (-18.0, 16.0, 5.5, 43.5), 'oman': (50.0, 15.0, 61.0, 27.5)}
KUST_MARGINAL = 0.05  # grader (cirka 5,5 km i nord–sydlig led); mätningen i docs/granskningar/2026-11-26-kustriken-klippta-1444.md
KUST_FORENKLA = 0.02  # kustlinjen förenklas så här mycket (under marginalen, så att allt land står kvar inom gränsen)
KUST_DEC = 2
KUST_REST = 0.0005  # bitar som klippningen lämnar efter sig, mindre än så här (kvadratgrader, cirka 6 km2), tas bort


def rnd(o, nd=1):
    if isinstance(o, (list, tuple)):
        if o and isinstance(o[0], (int, float)):
            return [round(o[0], nd), round(o[1], nd)]
        return [rnd(x, nd) for x in o]
    return o


def member_periods(by_name, cname, years=None, feats=None):
    """Perioderna för en del av ett rike: (start, slut, geometri, yta i km2).

    En del är ett namn i Cliopatria, eller en lista med namn som slås ihop år för år, till exempel ett
    moderland och dess kolonier som ligger som egna poster (#71). years = (från, till) klipper spannet.
    feats ersätter Cliopatrias poster för ett namn (riken som byggs om med EXTEND, #336)."""
    if not isinstance(cname, list):
        items = [(f['properties']['FromYear'], f['properties']['ToYear'], shape(f['geometry']).buffer(0), f['properties']['Area'])
                 for f in sorted(feats if feats is not None else by_name.get(cname, []), key=lambda f: f['properties']['FromYear'])]
    else:
        feats = [f for n in cname for f in by_name.get(n, [])]
        cuts = sorted({f['properties']['FromYear'] for f in feats} | {f['properties']['ToYear'] + 1 for f in feats})
        items = []
        for a, b in zip(cuts, cuts[1:]):
            on = [f for f in feats if f['properties']['FromYear'] <= a <= f['properties']['ToYear']]
            if on:
                items.append((a, b - 1, unary_union([shape(f['geometry']).buffer(0) for f in on]),
                              sum(f['properties']['Area'] for f in on)))
    if years:
        items = [(max(a, years[0]), min(b, years[1]), g, ar) for a, b, g, ar in items if b >= years[0] and a <= years[1]]
    return items


def join_periods(base, names, by_name):
    """Lägger till Cliopatria-posterna i names till perioderna i base de år de finns (Osmanska riket med Tripolitanien,
    #1330). Perioderna delas där posterna börjar eller slutar; år utan dem behåller sin gräns oförändrad.
    Ett namn kan vara (namn, från, till): då räknas bara de poster som ligger helt inom åren (Alexanders erövringar
    under namnet "Ptolemaic Kingdom", #1382)."""
    def within(n):
        if isinstance(n, (list, tuple)):
            name, a, b = n
            return [f for f in by_name.get(name, []) if a <= f['properties']['FromYear'] and f['properties']['ToYear'] <= b]
        return by_name.get(n, [])
    feats = [f for n in names for f in within(n)]
    cuts = {f['properties']['FromYear'] for f in feats} | {f['properties']['ToYear'] + 1 for f in feats}
    out = []
    for a, b, g, ar in base:
        edges = [a] + sorted(c for c in cuts if a < c <= b) + [b + 1]
        for x, y in zip(edges, edges[1:]):
            on = [f for f in feats if f['properties']['FromYear'] <= x <= f['properties']['ToYear']]
            if on:
                out.append((x, y - 1, unary_union([g] + [shape(f['geometry']).buffer(0) for f in on]),
                            ar + sum(f['properties']['Area'] for f in on)))
            else:
                out.append((x, y - 1, g, ar))
    return out


def homeland_shape(by_name, names, window, raw, year, tol, min_area):
    """Moderlandet det året: Cliopatria-delarna i names (eller hela riket om names är tom) inom fönstret
    (bbox [väst, syd, öst, nord] eller en polygon), förenklat som riket. None om inget finns."""
    parts = [shape(f['geometry']).buffer(0) for n in names for f in by_name.get(n, [])
             if f['properties']['FromYear'] <= year <= f['properties']['ToYear']] if names else [raw]
    if not parts:
        return None
    w = Polygon(window) if isinstance(window[0], (list, tuple)) else box(*window)
    g = unary_union(parts).intersection(w).intersection(raw)
    if g.geom_type == 'GeometryCollection':
        g = unary_union([x for x in g.geoms if x.geom_type in ('Polygon', 'MultiPolygon')])
    if g.is_empty:
        return None
    g = g.simplify(tol, preserve_topology=True)
    if g.geom_type == 'MultiPolygon':
        g = unary_union([x for x in g.geoms if x.area > min_area] or [max(g.geoms, key=lambda x: x.area)])
    return None if g.is_empty else g


def raw_periods(gid, cname, opts, by_name, disputed, ne):
    """En dels råa perioder (start, slut, geometri, yta i km2) före förenklingen: Cliopatrias gräns efter EXTEND, ne, join,
    fill, prepend, minus, clip och DISPUTED. Används av main och av de delade gränserna (#1765)."""
    feats = None
    if gid in EXTEND and EXTEND[gid]['polity'] == cname:
        feats = extend(by_name, EXTEND[gid])
    # En del utan Cliopatria-namn (None) får hela sin gräns ur DISPUTED (Palestina, #644)
    # eller, med `ne`, ur ett land i Natural Earth (små stater, #722)
    if cname is None:
        g0 = ne[opts['ne']] if opts.get('ne') else Polygon()
        base = [(*opts['years'], g0, km2(g0) if opts.get('ne') else 0)]
    else:
        base = member_periods(by_name, cname, opts.get('years'), feats)
        # Cliopatrias årtal men gränsen ur Natural Earth från året ne_from (Andorra och Monaco, #719)
        if opts.get('ne'):
            g1 = ne[opts['ne']]
            base = [(a, b, g1, km2(g1)) if a >= opts.get('ne_from', a) else (a, b, g, ar) for a, b, g, ar in base]
    # plus: perioder ur andra Cliopatria-poster (namn, från, till) som läggs till som egna perioder, utan att slås ihop med
    # gränsen i base. Används där Cliopatria ritar ett rikes gräns under ett annat rikes namn (Marocko 1260–1343, #2550)
    if opts.get('plus'):
        for n, a, b in opts['plus']:
            base = base + member_periods(by_name, n, (a, b))
        base.sort(key=lambda q: q[0])
    # skip: Cliopatria-perioder som ligger helt inom något av spannen (från, till) visas inte, till exempel en fläck
    # på några hundra km² mitt i spannet (Kungariket Armenien 208–207 f.Kr., #646)
    if opts.get('skip'):
        base = [q for q in base if not any(s <= q[0] and q[1] <= e for s, e in opts['skip'])]
    # join: andra Cliopatria-poster som läggs till delen de år de finns, utan att ändra gränsen övriga år (#1330)
    if opts.get('join'):
        base = join_periods(base, opts['join'], by_name)
    # fill: år där gränsen är statens egen gräns i Cliopatria ett annat år (ockupation och inbördeskrig, #1332)
    if opts.get('fill'):
        base = fill_periods(base, opts['fill'], by_name)
    # prepend: år före Cliopatrias första år, utan egen gräns; gränsen läggs till ur DISPUTED (Östtimor, #644)
    if opts.get('prepend'):
        base = [(*opts['prepend'], Polygon(), 0)] + base
    if opts.get('minus'):
        base = minus_others(base, opts['minus'], by_name, opts.get('minusKeepWestOf'))
    # minusAt: ett område ur Cliopatria ett visst år klipps bort under vissa år (Tyska förbundet utan Östpreussen, Västpreussen och
    # Posen, #2976); addAt: områden ur andra poster läggs till som egna perioder (Preussen får de bortklippta delarna)
    if opts.get('minusAt'):
        base = minus_fixed(base, opts['minusAt'], by_name)
    if opts.get('addAt'):
        base = add_fixed(base, opts['addAt'], by_name)
    # clip: bara den del av posten som ligger i rutan (väst, syd, öst, nord). Används där en Cliopatria-post är flera
    # kolonier som inte hänger ihop, så att rutan inte drar någon ny gräns (Italienska kolonier i Afrika, #1330)
    if opts.get('clip'):
        cb = box(*opts['clip'])
        base = [(a, b, g.intersection(cb), km2(g.intersection(cb))) for a, b, g, _ar in base]
        base = [q for q in base if not q[2].is_empty]
    return apply_disputed(base, gid, disputed)


def simplify_alone(raw, tol, min_area):
    """Ett rikes gräns förenklad för sig (Douglas–Peucker), med öar under min_area borttagna, som verktyget alltid har gjort."""
    g = raw.simplify(tol, preserve_topology=True)
    if g.geom_type == 'MultiPolygon':
        g = unary_union([q for q in g.geoms if q.area > min_area] or [max(g.geoms, key=lambda q: q.area)])
    return g


# Delade gränser mellan grannriken (#1765): grupperna i en region i SHARED_REGIONS förenklas tillsammans som en täckning
# (shapely.coverage_simplify, Visvalingam–Whyatt, kräver shapely 2.1 och GEOS 3.12), så att två grannar får samma linje där de
# möts och inte ritas ovanpå varandra. Övriga riken förenklas var för sig som förut. Piloten (steg 1, DasKrokodils ja 2026-11-20)
# låg bakom en flagga; steg 2 (DasKrokodils ja 2026-11-26, docs/beslut/2026-11-26-delade-granser-steg-2.md) slår på regionerna
# nedan i datan, så att en vanlig körning bygger samma filer som i repot. En ny region läggs till här, mäts och byggs om.
# Utredningen: docs/granskningar/2026-11-15-delade-granser-forenkling.md, piloten: docs/granskningar/2026-11-20-delade-granser-pilot.md,
# steg 2: docs/granskningar/2026-11-26-delade-granser-steg-2.md.
#
# En region: groups = grupper (hela gruppen) eller (grupp, del) när bara en del av gruppen hör till regionen; ordningen avgör vem
# en remsa går till. years = (från, till): perioder som börjar de åren får den delade gränsen, övriga förenklas för sig som förut.
# tol = toleransen i coverage_simplify (ungefär roten ur ytan i kvadratgrader på de trianglar som tas bort). lat = breddgraden
# som x skalas med (cos) före förenklingen och tillbaka efter, så att toleransen blir ungefär lika stor i km åt alla håll långt
# norrut (punkt 4 i pilotrapporten); None = ingen skalning. En region får inte nå datumgränsen (180°): shared_borders stannar då,
# eftersom polygonize och coverage_simplify annars kan dra gränser tvärs över kartan (punkt 8).
SHARED_REGIONS = {
    # England, Skottland och Man med föregångarna, Nordsjöväldet och Angevinska riket, alla år de finns (534–1708), så att
    # gränsen inte hoppar vid en kant mitt i rikenas tid (punkt 5 och 6 i pilotrapporten). Toleransen är pilotens.
    'brittiska-oarna': {'groups': ('wessex', 'mercia', 'northumbria', 'dal-riata', 'strathclyde', 'kungariket-skottland',
                                   'kungariket-man', 'kungariket-england', 'nordsjovaldet', 'angevinska-riket'),
                        'years': (500, 1708), 'tol': 0.1, 'lat': None},
    # Ryssland och Sibirien (#1743): Moskvariket från början (1294), Sibirkhanatet, Kazakkhanatet och deras grannar. Från
    # 1600 till 1793 (Polen–Litauen–Ryssland, #1765) ingår Storfurstendömet Litauen, Jagellonska ätten, Polsk-litauiska samväldet
    # och Krimkhanatet, så att Samväldet och Ryska tsardömet delar en gräns. Ryska imperiet (1721–) ingår inte: det når datumgränsen.
    # Kungariket Frankrike ingår inte (steg 5 prövades och drogs tillbaka): med delad gräns når 1687–1690 inte Luxemburg (platser.json)
    # Kalmarunionen är med för Karelen (#1743); utan den överlappar Kalmarunionen och Moskvariket där upp till 0,24 kv.grader.
    # Toleransen 0,15: med 0,2 hamnar Köpenhamn utanför Kalmarunionen också med marginalen (tests/area-lookup.test.mjs, #1524)
    'ryssland-sibirien': {'groups': ('moskvariket', 'republiken-novgorod', ('ryska-imperiet', 'ryska-tsardomet'),
                                     ('mongolriket', 'gyllene-horden'), 'kazankhanatet', 'astrachankhanatet', 'nogajhorden',
                                     'sibirkhanatet', 'kazakkhanatet', 'mogulistan', 'timuridriket', 'buchara', 'khanatet-khiva',
                                     'kalmarunionen', 'storfurstendomet-litauen', 'jagellonska-atten', 'polsk-litauiska-samvaldet',
                                     'krimkhanatet', 'preussen', 'habsburgska-riket', 'svenska-stormaktsvaldet',
                                     'konungariket-danmark', 'kungariket-ungern', 'republiken-venedig', 'kyrkostaten'),
                          'years': (1294, 1793), 'tol': 0.15, 'lat': 55},
}
SHARED_DECIMALS = 2  # alla perioder i täckningen avrundas lika (DECIMALS), annars flyttas en gemensam hörnpunkt olika
# Överlapp i underlaget (kvadratgrader): en yta som två riken delar ett år och som är större än så här (Isle of Man i både
# Northumbria och Dalriada, #1744) blir en egen bit i täckningen och läggs till båda rikena, som i Cliopatria (punkt 2 i
# pilotrapporten). Mindre överlapp, och smala remsor under cirka 2 * SLIVER grader breda, är samma gräns något olika ritad; de
# går till den del som står först i regionen.
SHARED_SLIVER = 0.01
# En del som behåller sin gräns från ett tidigare år (MERGE) får ändå en ny gräns ur årets täckning om den annars skulle
# överlappa en granne mer än så här (kvadratgrader, cirka 7 km2), utöver det som de delar i underlaget
SHARED_FIX = 0.001


def region_keys(region, groups=None):
    """Nycklarna (grupp, del) i en region, i regionens ordning."""
    groups = GROUPS if groups is None else groups
    keys = []
    for item in SHARED_REGIONS[region]['groups']:
        gid, only = (item, None) if isinstance(item, str) else item
        keys += [(gid, m[1]) for m in groups[gid][2] if only is None or m[1] == only]
    return keys


def _scale_x(g, s):
    return g if s == 1.0 else shapely.transform(g, lambda c: c * np.array([s, 1.0]))


def cover_years(raws, years, tol, min_area, merge, sliver=SHARED_SLIVER, fix=SHARED_FIX, xscale=1.0):
    """Förenklar grannar tillsammans (coverage_simplify) för varje år där någon av dem börjar en period inom years (från, till).

    raws = {nyckel: [(start, slut, rå geometri), ...]} i den ordning som avgör vem en remsa går till; min_area och merge =
    {nyckel: värde} som i OVERRIDES; xscale = faktorn som x skalas med före förenklingen (cos för breddgraden). Returnerar
    ({(nyckel, år): geometri}, {nyckel: år med ny gräns}, [rader om överlapp i underlaget]). Ett år med ny gräns är en ny period
    i main (perioden delas där, och slås inte ihop med den förra); för övriga periodstarter i svaret är geometrin den förra
    periodens, så att main slår ihop dem. Delar som saknas i svaret förenklas för sig som förut. En yta som flera delar täcker
    i underlaget (mer än sliver) blir en egen bit i täckningen och läggs till alla dem. Öar under min_area tas bort efter
    förenklingen, men bara delar som inte rör en granne, så att ingen del tas bort på bara ena sidan av en gemensam gräns."""
    keys = list(raws)
    starts = sorted({s for k in keys for s, e, g in raws[k] if years[0] <= s <= years[1]})
    out, cuts, cur, notes = {}, {}, {}, {}  # notes: rad -> startår, så att samma rad skrivs en gång
    for y in starts:
        act = [(k, g) for k in keys for s, e, g in raws[k] if s <= y <= e and not g.is_empty]
        # Alla gränser skärs mot varandra (polygonize), så att grannar får samma hörnpunkter där de möts, och varje yta går
        # till de riken som täcker den
        faces = list(shapely.polygonize([unary_union([g.boundary for k, g in act])]).geoms)
        by_owners = {}
        for f in faces:
            p = f.point_on_surface()
            ow = tuple(k for k, g in act if g.contains(p))
            if ow:
                by_owners.setdefault(ow, []).append(f)
        pieces = {}
        for ow, fs in by_owners.items():
            if len(ow) > 1:
                ar = sum(f.area for f in fs)
                # Smala remsor (under cirka 2 * SLIVER grader breda, som i big_change) är samma gräns något olika ritad
                if ar <= sliver or unary_union(fs).buffer(-SLIVER).is_empty:
                    ow = ow[:1]  # en remsa går till den som står först
                else:
                    notes.setdefault(f'{" och ".join(k[-1] for k in ow)} överlappar {ar:.3f} kv.grader i underlaget, ritas i båda', []).append(y)
            pieces.setdefault(ow, []).extend(fs)
        pk = [ow for ow in pieces]
        pg = {ow: polygons_only(unary_union(pieces[ow])) for ow in pk}
        pk = [ow for ow in pk if not pg[ow].is_empty]
        # En täckning ska vara giltig: delar vars bitar inte möts i samma hörnpunkter (shapely.coverage_invalid_edges) hålls utanför
        while len(pk) > 1:
            bad = {k for ow, e in zip(pk, shapely.coverage_invalid_edges([pg[ow] for ow in pk])) if not e.is_empty for k in ow}
            if not bad:
                break
            notes.setdefault(f'{", ".join(k[-1] for k in sorted(bad))} är ingen giltig täckning, utanför täckningen', []).append(y)
            pk = [ow for ow in pk if not set(ow) & bad]
        if len({k for ow in pk for k in ow}) > 1:
            done = shapely.coverage_simplify([_scale_x(pg[ow], xscale) for ow in pk], tol)
            sp = {ow: _scale_x(g, 1.0 / xscale) for ow, g in zip(pk, done)}
        else:
            sp = {}
        simple = {}
        for ow, g in sp.items():
            for k in ow:
                simple.setdefault(k, []).append(g)
        simple = {k: polygons_only(unary_union(v)) for k, v in simple.items()}
        both = {}  # (a, b) -> de bitar som a och b delar i underlaget, förenklade
        for ow, g in sp.items():
            for i, a in enumerate(ow):
                for b in ow[i + 1:]:
                    both.setdefault(tuple(sorted((a, b))), []).append(g)
        both = {p: unary_union(v) for p, v in both.items()}
        for k in simple:
            g = simple[k]
            if g.geom_type == 'MultiPolygon':
                others = [simple[o] for o in simple if o != k]
                keep = [q for q in g.geoms if q.area > min_area[k] or any(q.intersects(o) for o in others)]
                simple[k] = unary_union(keep or [max(g.geoms, key=lambda q: q.area)])
        # Vilka som får en ny gräns i år. En del som börjar en period behåller sin förra gräns om ändringen är mindre än merge
        # (som MERGE i main); main slår då ihop perioderna. Annars får den täckningens gräns. Skulle en behållen gräns överlappa
        # en grannes nya gräns mer än fix (utöver det de delar i underlaget), får också den täckningens gräns i år (perioden delas),
        # så att två grannar ett visst år alltid kommer ur samma täckning där det behövs.
        active = {k for k, _g in act}
        for k in list(cur):
            if k not in active or not any(s <= y - 1 <= e for s, e, g in raws[k]):
                del cur[k]  # delen fanns inte förra året: ingen förra gräns att behålla
        starting = {k for k in active if any(s == y for s, e, g in raws[k])}
        for k in starting - set(simple):
            cur.pop(k, None)  # utanför täckningen i år: förenklas för sig i main
        fresh = set()
        for k in simple:
            prev = cur.get(k)
            # Utan förra delade gräns (ny, eller förenklad för sig förra året) får delen täckningens gräns i år, också mitt i en period
            if prev is None or (k in starting and prev.symmetric_difference(simple[k]).area >= merge[k] * prev.area):
                fresh.add(k)
        while True:
            now = {k: (simple[k] if k in fresh else cur[k]) for k in simple if k in fresh or k in cur}
            more = set()
            for a in now:
                for b in now:
                    if a < b and (a not in fresh or b not in fresh) and now[a].intersects(now[b]):
                        ov = now[a].intersection(now[b])
                        if (a, b) in both:
                            ov = ov.difference(both[(a, b)])
                        if ov.area > fix:
                            more |= {a, b} - fresh
            if not more:
                break
            fresh |= more
        for k in simple:
            if k in fresh:
                cur[k] = simple[k]
                out[(k, y)] = simple[k]
                cuts.setdefault(k, set()).add(y)
            elif k in starting:
                out[(k, y)] = cur[k]  # samma geometri som förra perioden: main slår ihop dem
    return out, cuts, [f'{", ".join(map(str, ys))}: {msg}' for msg, ys in notes.items()]


def shared_borders(by_name, disputed, ne, region):
    """De delade gränserna (#1765) för en region i SHARED_REGIONS: ({(grupp, del, start): förenklad geometri}, {(grupp, del): år
    där en period delas}, rader om överlapp i underlaget). Täckningen byggs av verktygets egna råa gränser (raw_periods), inte
    direkt ur Cliopatria."""
    reg = SHARED_REGIONS[region]
    years = reg['years']
    raws, min_area, merge = {}, {}, {}
    for gid, pid in region_keys(region):
        cname, _pid, _psv, _color, *rest = next(m for m in GROUPS[gid][2] if m[1] == pid)
        opts = rest[0] if rest else {}
        raws[(gid, pid)] = [(s, e, g) for s, e, g, _ar in raw_periods(gid, cname, opts, by_name, disputed, ne)]
        _tol, merge[(gid, pid)], min_area[(gid, pid)] = OVERRIDES.get(gid, (TOL, MERGE, MIN_AREA))
        # I en täckning slås perioder ihop under högst MERGE: Ryska imperiets 0,05 (filstorleken för hela imperiet) skulle annars
        # behålla Ryska tsardömets gräns från 1582 också 1588–1594, och den överlappar då Sverige med cirka 5 kv.grader
        merge[(gid, pid)] = min(merge[(gid, pid)], MERGE)
        # Datumgränsen (punkt 8): en täckning som når 180° måste delas där först, och det gör verktyget inte ännu
        for s, e, g in raws[(gid, pid)]:
            if e >= years[0] and s <= years[1] and not g.is_empty and (g.bounds[0] <= -179.9 or g.bounds[2] >= 179.9):
                raise SystemExit(f'delade gränser (#1765): {gid} {pid} {s}–{e} når datumgränsen; regionen {region} kan inte '
                                 'förenklas som en täckning utan att delas vid 180° först')
    xs = float(np.cos(np.radians(reg['lat']))) if reg.get('lat') is not None else 1.0
    got, cuts, notes = cover_years(raws, years, reg['tol'], min_area, merge, xscale=xs)
    return {(k[0], k[1], y): g for (k, y), g in got.items()}, cuts, notes


def split_at(items, cuts):
    """Delar perioder (start, slut, geometri, yta) vid åren i cuts (#1765), med samma geometri och yta i båda delarna."""
    out = []
    for a, b, g, ar in items:
        edges = [a] + sorted(c for c in cuts if a < c <= b) + [b + 1]
        out += [(x, z - 1, g, ar) for x, z in zip(edges, edges[1:])]
    return out


def big_change(a, b):
    """Största sammanhängande del (km2) av gränsändringen mellan perioderna a och b, om den är större än SPLIT_KM2
    och SPLIT_SHARE av a:s yta och b börjar SPLIT_FROM eller senare, annars 0 (#1732). a är den period vars form
    gäller om de slås ihop."""
    if b['start'] < SPLIT_FROM:
        return 0
    d = a['_raw'].symmetric_difference(b['_raw'])
    if d.is_empty:
        return 0
    d = d.buffer(-SLIVER).buffer(SLIVER)
    parts = getattr(d, 'geoms', [d])
    big = max((km2(x) for x in parts if not x.is_empty), default=0)
    return round(big) if big > max(SPLIT_KM2, SPLIT_SHARE * a['areaKm2']) else 0


def same_homeland(a, b, merge):
    """Perioder slås bara ihop om moderlandet också är nästan detsamma (eller saknas i båda)."""
    ha, hb = a.get('_home'), b.get('_home')
    if ha is None or hb is None:
        return ha is None and hb is None
    return ha.symmetric_difference(hb).area < merge * ha.area


# Svenska namn på lydriken som inte är egna riken i GROUPS (#75); engelska namnet är Cliopatrias
INFLUENCE_NAMES = {
    'Ziyadid dynasty': 'Ziyadiderna', 'Ayyubid Sultanate': 'Ayyubidernas sultanat', 'Sultanate of Rum': 'Rumsultanatet',
    'Delhi Sultanate': 'Delhisultanatet', 'Ostrogothic Kingdom': 'Östgoternas rike', 'Papal States': 'Kyrkostaten',
    'East Franks': 'Östfrankiska riket', 'Kidarites': 'Kidariterna', 'Jalayirid Sultanate': 'Jalayiridernas sultanat',
    'Kingdom of Georgia': 'Kungariket Georgien', 'Qara Qoyunlu': 'Qara Qoyunlu', 'Joseon': 'Joseon (Korea)',
    # Wikidata Q1311219 saknar svensk etikett; typordet översatt som de, es och fr ("Königreich Jaffna", #645)
    'Jaffna kingdom': 'Kungariket Jaffna',
}
# Relationer i Cliopatria som källorna motsäger och därför inte visas (#75): (lydrike, överhuvud) med motivering.
INFLUENCE_SKIP = {
    # Cliopatria anger att Seleukidriket lydde under Romerska republiken 204–190 f.Kr. Enligt wp-roman-seleucid-war
    # krigade de 192–188 f.Kr., och först freden i Apameia 188 f.Kr. tvingade Antiochos III att lämna Mindre Asien.
    ('Seleucid Empire', 'Roman Republic'): 'motsägs av källorna (Roman–Seleucid War, Wikipedia)',
}
INFLUENCE_MIN = 0.3  # inflytande mindre än så här (kvadratgrader, cirka 3 000 km2) tas bort, ofta bara glipor mellan gränserna


def relations(src):
    """Cliopatrias relationer där ett rike lydde under ett annat (#75): poster av typen RELATION med namnet
    '(Allegiance of A to B)' eller '(Vassalage of A to B)'. Geometrin är A:s och B:s områden tillsammans.
    Returnerar {B: [(A, relation, från, till, geometri)]}. Allianser och personalunioner räknas inte."""
    out = {}
    for f in src['features']:
        p = f['properties']
        if p['Type'] != 'RELATION':
            continue
        m = re.match(r'\((Allegiance|Vassalage) of (.+) to (.+)\)$', p['Name'])
        if m:
            kind, a, b = m.groups()
            out.setdefault(b, []).append((a, kind.lower(), p['FromYear'], p['ToYear'], shape(f['geometry']).buffer(0)))
    return out


def influence_periods(rels, cname, core, own, names, tol, merge, min_area):
    """Inflytandet för en del av ett rike (#75): områden som enligt Cliopatria lydde under delen (lojalitet eller
    vasallskap), men inte hörde till den. Det är relationens område minus delens eget område samma år (core =
    [(start, slut, geometri)] ur member_periods). Lydriken som själva är delar av samma grupp (own, till exempel
    khanaten under Yuan) ritas redan som egna riken och hoppas över. names = {Cliopatria-namn: namn} för riken
    som har ett eget namn i GROUPS."""
    targets = [n.strip('()') for n in (cname if isinstance(cname, list) else [cname])]
    out = []
    for a, kind, fy, ty, rg in sorted((r for t in targets for r in rels.get(t, [])), key=lambda r: (r[0], r[2])):
        if a.strip('()') in own or any((a, t) in INFLUENCE_SKIP for t in targets):
            continue
        cuts = sorted({fy, ty + 1} | {s for s, e, g in core if fy < s <= ty} | {e + 1 for s, e, g in core if fy <= e < ty})
        for s, e in zip(cuts, cuts[1:]):
            here = [g for cs, ce, g in core if cs <= s <= ce]
            if not here:
                continue  # delen finns inte på kartan det året
            g = rg.difference(here[0]).simplify(tol, preserve_topology=True)
            parts = [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > max(min_area, 0.05)]
            g = unary_union(parts) if parts else None
            if g is None or g.area < INFLUENCE_MIN:
                continue
            last = out[-1] if out else None
            if (last and last['_a'] == a and last['end'] + 1 >= s
                    and last['_shape'].symmetric_difference(g).area < merge * last['_shape'].area):
                last['end'] = e - 1
                continue
            out.append({'start': s, 'end': e - 1, 'relation': kind, 'name': names.get(a, {'en': a}), '_a': a, '_shape': g,
                        'geometry': {'type': mapping(g)['type'], 'coordinates': rnd(mapping(g)['coordinates'])}})
    for q in out:
        del q['_a'], q['_shape']
    return sorted(out, key=lambda q: q['start'])


def drop_remnants(by_name):
    """Tar bort rester ur Cliopatria (#1333): perioder i en post som är mindre än REMNANT_SHARE av postens
    största period och som till mest REMNANT_INSIDE av sin yta ligger inom postens övriga, större perioder.
    Det är fläckar långt från riket, till exempel Kingdom of Denmark 1402–1406 (73 km² i finska Lappland).
    Ett rike som krymper till en del av sitt gamla område (Mogulriket 1857–1858, Delhi) står kvar.
    Returnerar de borttagna som (namn, från, till, yta)."""
    gone = []
    for name, feats in by_name.items():
        top = max(f['properties']['Area'] for f in feats)
        small = [f for f in feats if f['properties']['Area'] < REMNANT_SHARE * top]
        if not small:
            continue
        big = unary_union([shape(f['geometry']).buffer(0) for f in feats if f['properties']['Area'] >= REMNANT_SHARE * top])
        for f in small:
            g = shape(f['geometry']).buffer(0)
            if g.is_empty or g.intersection(big).area < REMNANT_INSIDE * g.area:
                p = f['properties']
                gone.append((name, p['FromYear'], p['ToYear'], round(p['Area'])))
                feats.remove(f)
    return gone


def fix_swapped_shapes(by_name):
    """Rättar poster i Cliopatria (v0.0.1 och v0.2.1) där två riken har bytt geometri (#1187).

    1895–1897 ligger "Qajar Dynasty" i Nederländska Ostindien och "Dutch East Indies" i Iran:
    ytorna (1 780 919 och 1 611 467 km²) motsvarar Ostindien och Iran 1898. Geometrierna byts
    tillbaka, och "(Netherlands)" samma år byggs om av Nederländerna och den rättade kolonin.
    """
    from shapely.geometry import shape, mapping
    from shapely.ops import unary_union

    def one(name, a, b):
        hits = [f for f in by_name.get(name, []) if (f['properties']['FromYear'], f['properties']['ToYear']) == (a, b)]
        return hits[0] if len(hits) == 1 else None

    qajar, dei = one('Qajar Dynasty', 1895, 1897), one('Dutch East Indies', 1895, 1897)
    nl_all = one('(Netherlands)', 1895, 1897)
    nl = next((f for f in by_name.get('Netherlands', [])
               if f['properties']['FromYear'] <= 1895 and f['properties']['ToYear'] >= 1897), None)
    if not (qajar and dei and nl and nl_all):
        return  # en annan version av Cliopatria: inget att rätta
    if shape(qajar['geometry']).centroid.x < 90:
        return  # redan rätt i källan
    qajar['geometry'], dei['geometry'] = dei['geometry'], qajar['geometry']
    qajar['properties']['Area'], dei['properties']['Area'] = dei['properties']['Area'], qajar['properties']['Area']
    merged = unary_union([shape(nl['geometry']).buffer(0), shape(dei['geometry']).buffer(0)])
    nl_all['geometry'], nl_all['properties']['Area'] = mapping(merged), km2(merged)


def main():
    # Cliopatrias -N är N f.Kr. och räknas om till astronomiska år (1 - N) direkt vid läsningen (#1989, tools/cliopatria_ar.py);
    # alla årtal i GROUPS och i resten av skriptet är astronomiska.
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    flags = [a for a in sys.argv[1:] if a.startswith('--')]
    if len(args) != 1 or any(not f.startswith(('--ut=', '--bara=')) for f in flags):
        raise SystemExit('Användning: python3 tools/riken.py <cliopatria.geojson> [--ut=<mapp>] [--bara=<grupp>,<grupp>…]')
    # --bara=<id>,<id> (#2903): bygger bara de här grupperna. Övriga gruppers filer rörs inte, och deras poster i index.json
    # skrivs som de står, så att en ny grupp kan läggas till utan att något annat i data/empires ändras
    bara = next((set(f[len('--bara='):].split(',')) - {''} for f in flags if f.startswith('--bara=')), None)
    if bara is not None:
        okanda = sorted(bara - set(GROUPS))
        if okanda or not bara:
            raise SystemExit(f'--bara: okända grupper {okanda}' if okanda else '--bara: ingen grupp angiven')
        oa = sorted(bara & {g for t, k, *_ in OA_GRANS for g in (t, k)})
        if oa:
            raise SystemExit(f'--bara: {oa} rör Östafrikas kust (oa_grans, #1787), som kräver alla grupper; bygg utan --bara')
    # De delade gränserna (#1765, steg 2) är på för regionerna i SHARED_REGIONS och kräver shapely 2.1 med GEOS 3.12
    if not hasattr(shapely, 'coverage_simplify') or shapely.geos_version < (3, 12, 0):
        raise SystemExit(f'De delade gränserna kräver shapely 2.1 eller senare med GEOS 3.12 eller senare (#1765), här shapely {shapely.__version__} '
                         f'med GEOS {".".join(map(str, shapely.geos_version))}: pip install "shapely>=2.1"')
    ut = next((Path(f[len('--ut='):]) for f in flags if f.startswith('--ut=')), None)
    src = las_cliopatria(args[0])
    by_name = {}
    for f in src['features']:
        p = f['properties']
        if p['Type'] == 'POLITY':
            by_name.setdefault(p['Name'], []).append(f)
    fix_swapped_shapes(by_name)
    for name, a, b, ar in drop_remnants(by_name):
        print(f'rest hoppas över (#1333): {name} {a}–{b}, {ar} km2')
    rels = relations(src)
    disputed = disputed_areas(by_name)  # omstridda gränser enligt Sveriges hållning (#644)
    ne = ne_shapes()  # små stater ur Natural Earth (#722)
    # Riken med eget namn i GROUPS, så att ett lydrike som också är ett eget rike på kartan får samma namn (#75)
    known = {}
    for _gid, (_sv, _en, _members, *_o) in GROUPS.items():
        for cname, _pid, psv, _color, *rest in _members:
            first = cname[0] if isinstance(cname, list) else cname
            if first is None:
                continue
            # En Cliopatria-post i flera delar (Sverige före och efter 1721, #70): den första delens namn gäller
            known.setdefault(first, {'sv': psv, 'en': (rest[0] if rest else {}).get('en', first.strip('()'))})
    for en_name, sv_name in INFLUENCE_NAMES.items():
        known.setdefault(en_name, {'sv': sv_name, 'en': en_name})
    # --ut=<mapp> skriver filerna i en annan mapp (till exempel för att jämföra en pilot), men de handskrivna fälten läses
    # ändå ur data/empires
    src_dir = ROOT / 'data/empires'
    out = ut or src_dir
    out.mkdir(exist_ok=True, parents=True)
    # Delade gränser (#1765): regionerna i SHARED_REGIONS förenklas var för sig som en täckning; en grupp hör till högst en region
    shared, shared_new, seen = {}, {}, {}
    for region in SHARED_REGIONS:
        for key in region_keys(region):
            if key in seen:
                raise SystemExit(f'delade gränser (#1765): {key} står i både {seen[key]} och {region}')
            seen[key] = region
        got, new, stats = shared_borders(by_name, disputed, ne, region)
        shared.update(got)
        shared_new.update(new)
        for line in stats:
            print(f'delade gränser (#1765, {region}):', line)
    # Faktarutorna skrivs för hand och ska inte försvinna när filerna byggs om
    old = src_dir / 'index.json'
    groups_old = {g['id']: g for g in json.loads(old.read_text())['groups']} if old.exists() else {}
    # Faktarutor, symboler och polityFacts (KEEP) skrivs för hand och läggs sist i gruppen
    kept = {k: kept_fields(g) for k, g in groups_old.items()}
    # Namnens översättningar (de, es, fr …) skrivs inte här utan står i datan (tools/riken_namn.py, #676). De
    # bevaras när filerna byggs om, så länge det svenska namnet är detsamma (annars är översättningen inaktuell)
    old_names = {}
    old_docs = []
    for k, g in groups_old.items():
        old_names[('group', k)] = g.get('name', {})
        f = src_dir / f'{k}.json'
        if f.exists():
            old_docs.append(json.loads(f.read_text()))
            for op in old_docs[-1].get('polities', []):
                old_names[('polity', k, op['id'])] = op.get('name', {})
    # Inflytandenamnens översättningar (#1220), efter engelskt namn ur index.json och rikesfilerna
    old_infl = old_influence_names(groups_old.values(), old_docs)

    def with_old(name, key):
        return keep_langs(name, old_names.get(key, {}))
    # Försvunna länder (#72): årtal, föregångare och efterträdare skrivs också för hand
    vanished = {k: g['vanished'] for k, g in groups_old.items() if 'vanished' in g}
    # Osäkra gränser (#73): skrivs för hand, med källa som säger att gränsen var osäker eller flytande
    uncertain = {k: g['uncertainBorder'] for k, g in groups_old.items() if 'uncertainBorder' in g}
    index = []
    for gid, (sv, en, members, *gopts) in GROUPS.items():
        if bara is not None and gid not in bara:
            if gid in groups_old:
                index.append(groups_old[gid])  # oförändrad (#2903)
            continue
        tol, merge, min_area = OVERRIDES.get(gid, (TOL, MERGE, MIN_AREA))
        if not members:
            # Ett land utan gräns i Cliopatria (#72): bara en post i index.json, med källornas årtal och en punkt.
            # En stat utan känd gräns (#2930) likadant, med capitalPoint (behålls som handskrivet fält, KEEP) i stället för vanished
            g = point_group(gid, sv, en, gopts[0]['color'], groups_old.get(gid))
            if g is None:
                print(f'{gid}: saknar vanished.point eller capitalPoint.point i index.json, hoppas över')
                continue
            index.append(g)
            print(f'{gid}: ingen gräns, punkt {(g.get("vanished") or g.get("capitalPoint"))["point"]["coordinates"]}')
            continue
        home = HOMELANDS.get(gid)
        polities = []
        own = {n.strip('()') for m in members for n in (m[0] if isinstance(m[0], list) else [m[0]]) if n}
        for cname, pid, psv, color, *rest in members:
            opts = rest[0] if rest else {}
            periods = []
            core = []  # delens ogenomskurna gräns per period, för inflytandet (#75)
            raws = raw_periods(gid, cname, opts, by_name, disputed, ne)
            if (gid, pid) in shared_new:
                raws = split_at(raws, shared_new[(gid, pid)])  # nya delade gränser mitt i en period (#1765)
            for start, end, raw, area in raws:
                core.append((start, end, raw))
                # Delade gränser (#1765, SHARED_REGIONS): gränsen ur grannarnas gemensamma förenkling
                g = shared.get((gid, pid, start))
                # Grannar med delade gränser avrundas lika (#1765), så att en gemensam hörnpunkt hamnar på samma ställe på båda sidor
                nd = DECIMALS.get(gid, 1) if g is None else max(DECIMALS.get(gid, 1), SHARED_DECIMALS)
                if g is None:
                    g = simplify_alone(raw, tol, min_area)
                if g.is_empty:
                    continue
                # gc: gränsen förenklad som förut (SAME_AS_TOL, #1466), för namnets plats och sammanslagningen av perioder
                gc = g
                if gid in SAME_AS_TOL:
                    gc = raw.simplify(SAME_AS_TOL[gid], preserve_topology=True)
                    if gc.geom_type == 'MultiPolygon':
                        gc = unary_union([q for q in gc.geoms if q.area > min_area] or [max(gc.geoms, key=lambda q: q.area)])
                # Namnet skrivs där den största delen av riket ligger
                c = (max(gc.geoms, key=lambda q: q.area) if gc.geom_type == 'MultiPolygon' else gc).representative_point()
                # label i GROUPS ersätter den uträknade punkten (små stater: huvudstaden, #722)
                lab = list(opts['label']) if opts.get('label') else [round(c.x, 1), round(c.y, 1)]
                q = {'start': start, 'end': end, 'areaKm2': round(area),
                     'label': lab, '_shape': gc, '_g': g, '_raw': raw, '_nd': nd,
                     'geometry': (valid_rounded(g, nd) if gid in MAKE_VALID else
                                  {'type': mapping(g)['type'], 'coordinates': rnd(mapping(g)['coordinates'], nd)})}
                # Huvudlandet (#74): den del av riket som är moderlandet. Den ritas kraftigare och får rikets namn.
                if home and 'homeland' in opts:
                    hg = homeland_shape(by_name, opts['homeland'], home['window'], raw, start, tol, min_area)
                    if hg is not None:
                        c = (max(hg.geoms, key=lambda x: x.area) if hg.geom_type == 'MultiPolygon' else hg).representative_point()
                        q['label'] = [round(c.x, 1), round(c.y, 1)]
                        q['homeland'] = {'type': mapping(hg)['type'], 'coordinates': rnd(mapping(hg)['coordinates'])}
                        q['_home'] = hg
                periods.append(q)
            # strict (#1730): områden i DISPUTED som klipps bort också efter förenklingen, och vars år delar perioderna
            # (borttagna ur gruppen, eller tillagda med add), så att en liten ändring inte slås ihop med perioden före
            strict = [(d, disputed[k], gid in d['remove']) for k, d in DISPUTED.items()
                      if d.get('strict') and (gid in d['remove'] or gid in d['add'])]
            splits = set(opts.get('splits', ())) | {y for d, _a, _r in strict for y in (d['from'], d.get('to', 9999) + 1)}
            splits |= shared_new.get((gid, pid), set())  # år med en ny delad gräns slås inte ihop med perioden före (#1765)
            merged = []
            for q in periods:
                # splits: år där perioderna aldrig slås ihop, så att en liten men viktig ändring syns (#644)
                if merged and merged[-1]['end'] + 1 >= q['start'] and q['start'] not in splits:
                    a, b = merged[-1]['_shape'], q['_shape']
                    if a.symmetric_difference(b).area < merge * a.area and same_homeland(merged[-1], q, merge):
                        big = big_change(merged[-1], q)
                        if not big:
                            merged[-1]['end'] = q['end']
                            continue
                        print(f'delas efter storlek (#1732): {gid} {pid} {q["start"]}, {big} km2')
                merged.append(q)
            for q in merged:
                active = [(d, a, r) for d, a, r in strict if d['from'] <= q['start'] and q['end'] <= d.get('to', 9999)]
                on = [(a, r) for d, a, r in active if not d.get('efter')]
                # efter (#1755): läggs på efter avrundningen, så att gränsen ur Natural Earth inte blir trappsteg på 0,1 grad.
                # Bara de nya gränsbitarna får tre decimaler
                post = [(a, r) for d, a, r in active if d.get('efter') and not (r and d.get('parts')) and not d.get('dec')]
                # dec (#1787): läggs på sist och avrundas till fler decimaler, så att skärningspunkterna mellan den förenklade gränsen
                # och rutans kant inte flyttas av avrundningen och gränsen utanför rutan blir exakt som förut
                post_dec = [(a, r, d['dec']) for d, a, r in active if d.get('efter') and d.get('dec')]
                # efter med parts (#1499): bara de delar som ligger helt i området tas bort efter förenklingen, så att en ö kan tas
                # bort utan att fastlandets gräns i samma ruta skärs om (Folkrepublikens förenklade Hainan)
                post_parts = [a for d, a, r in active if d.get('efter') and r and d.get('parts')]
                if on or post or post_parts or post_dec:
                    # Förenklingen kan bukta in över ett område som är borttaget ur Cliopatrias gräns (Saarbrücken och
                    # Kehl ligger några km från gränsen, franska kolonialväldet förenklas med 0,3 grader), så det klipps igen
                    g = q['_g']
                    for a, r in on:
                        g = polygons_only(g.difference(a) if r else unary_union([g, a]))
                    # Bara med dec (#1787) behåller gränsen sina koordinater som utan DISPUTED (också en ogiltig geometri långt
                    # bort görs inte om), så att rikets gräns utanför rutan blir exakt som förut
                    if on or post or post_parts:
                        q['geometry'] = valid_rounded(g, q['_nd'])
                    if post or post_parts:
                        g = shape(q['geometry'])
                        for a in post_parts:
                            g = drop_parts_within(g, a)
                        for a, r in post:
                            g = polygons_only(g.difference(a) if r else unary_union([g, a]))
                        q['geometry'] = valid_rounded(g, 3)
                    if post_dec:
                        # Bara de delar av gränsen som området når räknas om; övriga delar behåller sina koordinater, så att
                        # rikets gräns utanför rutan blir exakt som förut (också där den sedan förut inte är en giltig geometri)
                        g = shape(q['geometry'])
                        rest = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
                        touched = []
                        for a, r, _nd in post_dec:
                            hit = [x for x in rest + touched if x.intersects(a)]
                            rest = [x for x in rest if not x.intersects(a)]
                            hit = [polygons_only(shapely.make_valid(x)) for x in hit]  # de delar som räknas om görs giltiga
                            ng = polygons_only(unary_union(hit).difference(a) if r else unary_union(hit + [a]))
                            touched = [x for x in touched if not x.intersects(a)] + list(getattr(ng, 'geoms', [ng]))
                        touched = [x for x in touched if not x.is_empty]
                        new = valid_rounded(unary_union(touched), max(nd for _a, _r, nd in post_dec)) if touched else None
                        polys = [mapping(x)['coordinates'] for x in rest]
                        if new:
                            polys += new['coordinates'] if new['type'] == 'MultiPolygon' else [new['coordinates']]
                        polys = [json.loads(json.dumps(c)) for c in polys]
                        q['geometry'] = ({'type': 'Polygon', 'coordinates': polys[0]} if len(polys) == 1
                                         else {'type': 'MultiPolygon', 'coordinates': polys})
                    if '_home' in q:
                        hg = q['_home']
                        for a, r in on:
                            hg = polygons_only(hg.difference(a)) if r else hg
                        q['homeland'] = valid_rounded(hg, 1)
                        if any(r for a, r in post):
                            hg = shape(q['homeland'])
                            for a, r in post:
                                hg = polygons_only(hg.difference(a)) if r else hg
                            q['homeland'] = valid_rounded(hg, 3)
                # Kustriken (#1444): havet klipps bort sist, efter förenklingen och DISPUTED, så att perioderna står kvar
                if gid in KUST_KLIPP:
                    klipp_kust(q, gid)
                # Hål som avrundningen har gjort ytlösa tas bort sist, i alla grupper (#2903, #2915): de gör geometrin ogiltig
                # men syns inte. Förut bara Karamanlidynastin; 371 hål i 32 rikesfiler togs bort i datan i #2915
                q['geometry'] = drop_flat_holes(q['geometry'])
                if gid in ANTIMERIDIAN_PARTS:
                    add_parts(q, ANTIMERIDIAN_PARTS[gid])  # Tjukotkas östra del (#2915), sist
                del q['_shape']
                q.pop('_g', None)
                q.pop('_nd', None)
                q.pop('_raw', None)
                q.pop('_home', None)
            if not merged:
                print('saknas i Cliopatria:', cname)
                continue
            first = cname[0] if isinstance(cname, list) else cname
            # 'wikidata': None betyder inget id: Cliopatrias id gäller ibland något annat (Denmark-England, #1602)
            wd = opts['wikidata'] if 'wikidata' in opts else by_name[first][0]['properties'].get('Wikidata')
            pname = with_old({'sv': psv, 'en': opts.get('en', (first or '').strip('()'))}, ('polity', gid, pid))
            polity = {'id': pid, 'group': gid, 'name': pname, 'wikidata': wd,
                      'color': color,
                      'sources': (['cliopatria', 'natural-earth-lander'] if opts.get('ne') else ['cliopatria']) if first
                                 else ['natural-earth-lander'] if opts.get('ne') else ['natural-earth-omstridda'],
                      'review': 'source-checked', 'periods': merged}
            if wd is None:
                del polity['wikidata']  # inget verifierat id (#1602)
            if opts.get('point'):
                polity['point'] = True  # för litet för kartan: visas som en punkt med namn (#722)
            if isinstance(cname, list):
                polity['parts'] = cname  # Cliopatria-namnen som slogs ihop
            if home and 'homeland' in opts:
                polity['homeland'] = opts['homeland']  # Cliopatria-namnen för moderlandet
            if gid in uncertain:
                polity['uncertainBorder'] = True  # osäker gräns (#73): ritas med mjuk kant
            infl = influence_periods(rels, cname, core, own, known, tol, merge, min_area) if cname else None
            for q in infl or []:
                q['name'] = keep_langs(q['name'], old_infl.get(q['name'].get('en')))  # #1220
            if infl:
                polity['influence'] = infl  # lydriken och vasaller enligt Cliopatria (#75)
            polities.append(polity)
        doc = {'schema': 'historia-globen/areas@1', 'group': gid, 'polities': polities}
        (out / f'{gid}.json').write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')))
        index.append({'id': gid, 'name': with_old({'sv': sv, 'en': en}, ('group', gid)), 'color': polities[0]['color'],
                      'from': min(q['start'] for p in polities for q in p['periods']),
                      'to': max(q['end'] for p in polities for q in p['periods']),
                      'file': f'data/empires/{gid}.json',
                      'polities': [{'id': p['id'], 'name': p['name'], 'sources': p['sources'], 'review': p['review']} for p in polities]})
        if not any(m[0] for m in members):
            index[-1]['borderSource'] = 'Natural Earth'  # gränsen kommer inte från Cliopatria (#644)
        elif all(isinstance(m[-1], dict) and m[-1].get('ne') for m in members):
            # Cliopatrias årtal med gränsen ur Natural Earth (#719), från ett visst år när ne_from finns
            index[-1]['borderSource'] = ('Cliopatria / Natural Earth' if any(m[-1].get('ne_from') for m in members)
                                         else 'Natural Earth')
        if home:
            index[-1]['homeland'] = {'name': keep_langs(home['name'], groups_old.get(gid, {}).get('homeland', {}).get('name'))}
        if gid in vanished:
            index[-1]['vanished'] = vanished[gid]
        if gid in uncertain:
            index[-1]['uncertainBorder'] = uncertain[gid]
        # Inflytandet i korthet (#75), så att faktarutan kan nämna det utan att rikets fil har laddats
        infl = {}
        for p in polities:
            for q in p.get('influence', []):
                key = (p['id'], q['name']['en'], q['relation'])
                a = infl.setdefault(key, {'polity': p['id'], 'name': q['name'], 'relation': q['relation'], 'from': q['start'], 'to': q['end']})
                a['from'], a['to'] = min(a['from'], q['start']), max(a['to'], q['end'])
        if infl:
            index[-1]['influence'] = sorted(infl.values(), key=lambda a: a['from'])
        index[-1].update(kept.get(gid, {}))
        index[-1] = order_like(index[-1], groups_old.get(gid))  # samma fältordning som förut, så att diffen blir tom (#1220)
        size = (out / f'{gid}.json').stat().st_size
        print(f'{gid}: {len(polities)} riken, {sum(len(p["periods"]) for p in polities)} perioder, {size // 1000} kB')
    if bara is None:
        oa_grans(out)  # Östafrikas kust (#1787): gränsen mellan Kenyas och Tanzanias sida vid rutans kant
    # Grupperna i index.json i samma ordning som förut (#2903): ordningen i filen har vuxit fram för hand och följer inte alltid
    # GROUPS. En ny grupp läggs efter den grupp som står före den i GROUPS
    old_pos = {k: i for i, k in enumerate(groups_old)}
    keys, last = [], -1
    for n, g in enumerate(index):
        if g['id'] in old_pos:
            last = old_pos[g['id']]
            keys.append((last, 0, n))
        else:
            keys.append((last, 1, n))
    index = [g for _k, g in sorted(zip(keys, index), key=lambda kg: kg[0])]
    notes = ('Riken som områden (lagertyp område), ett rike per fil. Utdrag ur Cliopatria, datafil cliopatria_polities_only_v021 '
             '(version 0.2.1, Seshat Global History Databank, CC BY 4.0, https://zenodo.org/records/23128623), byggt med tools/riken.py. '
             f'Ändringar: geometrin är förenklad (Douglas-Peucker {TOL} grader, koordinater avrundade till 0.1 grad, öar under cirka 200 km2 '
             f'borttagna) och på varandra följande perioder där gränsen ändras mindre än {round(MERGE * 100)} procent är sammanslagna. '
             f'Från {SPLIT_FROM} slås perioder ändå inte ihop när en sammanhängande del av gränsändringen är större än '
             f'{SPLIT_KM2} km2 och {SPLIT_SHARE * 100:.1f} procent av riket (#1732), så att till exempel Hatay syns i Turkiet från 1939. '
             'Brittiska, spanska och portugisiska imperiet är förenklade hårdare (0.3 grader, 8 procent, öar under cirka 800 km2 borttagna), '
             'liksom Ryssland, Sovjetunionen, Japan och franska kolonialväldet (0.3 grader, 5 procent, öar under cirka 800 km2 borttagna) och nederländska kolonialväldet (0.3 grader, 8 procent). '
             'Rester i Cliopatria, perioder under 1 procent av postens största yta som till största delen ligger utanför postens '
             'övriga yta (till exempel Kingdom of Denmark 1402–1406, 73 km2 i Lappland), är borttagna (#1333). '
             'start/end är Cliopatrias årtal omräknade till astronomiska år: Cliopatria skriver N f.Kr. som -N ("negative for BCE", datan börjar -3400 = 3400BCE), här 1 - N, och Cliopatrias år 0, som bara är slutår före år 1, blir 0 (#1989). Namn inom parentes i Cliopatria, till exempel (British Empire), '
             'är Cliopatrias sammanslagning av ett imperiums alla delar. Bysantinska riket ingår i Romarriket som fortsättningen på '
             'Östromerska riket. index.json listar varje rike (grupp) med färg, tidsspann och fil; filen laddas först när riket behövs. '
             'areaKm2 är Cliopatrias yta för den första perioden i ett sammanslaget spann. label = [lon, lat] där namnet skrivs ut. '
             'Tysk-romerska riket efter 1458 är ihopbyggt av flera riken i Cliopatria, klippta mot rikets gräns 1458 utan Ungern och '
             'Tyska ordens Preussen (EXTEND i tools/riken.py, #336); där är areaKm2 räknad ur den byggda gränsen. '
             'Kolonialvälden och moderna imperier (R5, #71): '
             'parts listar Cliopatria-poster som är ihopslagna år för år till ett rike (Tyska riket med German Africa, '
             'Etiopiska kejsardömet med Ethiopia till 1974); då är areaKm2 summan av posternas ytor. homeland (#74) är moderlandet i ett '
             'utspritt välde: Cliopatria-posterna för moderlandet (polity.homeland) inom ett fönster runt moderlandet, och per period '
             'dess gräns (period.homeland); label står då i moderlandet. För Japan, där Cliopatria inte skiljer på Japan och kolonierna, '
             'är moderlandet huvudöarna och Ryukyuöarna, avgränsade med en polygon ur rikets eget område. index.json har då '
             'homeland.name, moderlandets namn. '
             'Försvunna länder (R6, #72): vanished är landets årtal enligt källorna (founded, dissolved), föregångare och '
             'efterträdare (predecessors, successors; group pekar på ett rike i den här filen, place på ett land i platser.json, wikidata är kontrollerat). '
             'Preussen visas 1526–1863, men bara de år Cliopatria har en egen gräns för Kungariket Preussen (1702–1808, 1814–1847 och 1863); Rhenförbundet 1809–1813 och Tyska förbundet 1815–1867 i Cliopatria är Preussens territorium; Preussen får polygonen 1809–1813 och de delar av Tyska förbundet som ligger i Östpreussen, Västpreussen och Posen (grupp tyska-forbunden, #2390, #2976). Europa 1792–1870 (#2390): Frankrike 1792–1814 (Första republiken, Direktoriet, Konsulatet och Första kejsardömet) ligger i franska-kolonialvaldet, och Österrikiska kejsardömet 1806–1867 i habsburgska-riket. Cliopatrias Första franska kejsardöme 1814 har ett hål vid Paris, där Cliopatria i stället ritar Storhertigdömet Berg (Grand Duchy of Berg), och Bayern, Württemberg, Baden, Sachsen, Hannover med flera tyska stater och Kyrkostaten har egna poster som kartan inte visar än. Neutrala Moresnet saknas i '
             'Cliopatria och har ingen fil, bara en punkt (vanished.point). '
             'Sverige (#70): Cliopatrias "Swedish Empire" 1612–1814 är delad i två delar med samma gränser, Svenska stormaktsväldet '
             'till och med 1721 (freden i Nystad) och Sverige 1722–1814. '
             'Inflytande (#75): polity.influence är områden som enligt Cliopatrias relationsposter (typ RELATION, '
             '"Allegiance of A to B" och "Vassalage of A to B") lydde under riket utan att höra till det: relationens område '
             'minus rikets eget område samma år, förenklat som riket, ytor under cirka 3 000 km2 borttagna. Lydriken som själva '
             'är delar av samma grupp (khanaten under Yuan) är inte med. index.json sammanfattar dem i influence. '
             'Osäker gräns (#73): uncertainBorder på gruppen i index.json skrivs för hand med källa (note, sources, review) '
             'och ger polity.uncertainBorder i rikets fil. '
             'Omstridda gränser i nutid (#644): följer Sveriges officiella hållning enligt UD (DISPUTED i tools/riken.py, '
             'docs/omstridda-granser.md). Krim och Sevastopol räknas till Ukraina även från 2014, och inte till Ryska federationen. '
             'Västbanken med Östra Jerusalem, Gaza och Golanhöjderna räknas inte till Israel från 1967; Staten Palestina '
             '(Västbanken med Östra Jerusalem och Gaza) visas från 2014, då Sverige erkände den. De gränserna kommer ur Natural Earth '
             '(ne_10m_admin_0_disputed_areas 5.1.1, public domain), och gruppen har då borderSource. Där är areaKm2 räknad ur den nya gränsen. '
             'Ockupation och inbördeskrig (#1332): där Cliopatria efter 1945 ritar en ockupationsmakt eller en part i ett inbördeskrig '
             'i stället för en stat, visas den internationellt erkända staten med sin egen gräns i Cliopatria ett närliggande år (fill i '
             'tools/riken.py), och makten klipps bort de åren; där är areaKm2 Cliopatrias yta för den gränsen. '
             'Källfel i Cliopatria, Tyskland 1920–1990 (#1706): Västberlin räknas inte till Femte franska '
             'republiken; Nazi Germanys småbitar i Sverige, ryska Karelen och Levanten, och före ockupationerna i Norge, Estland och '
             'på Naxos, är borttagna (DISPUTED i tools/riken.py). Västtyskland delas 1958, när Saarland kommer med i Cliopatria. '
             'Fortsättning (#1730): Saarområdet visas utan stat 1920–1934 (Nationernas förbund), Kehl hör inte till Frankrike från 1950, '
             'Selfkant och Elten hör till Västtyskland från 1963 (gränsen ur Natural Earth), gränsen mellan DDR och Västtyskland följer '
             'Västtysklands delstater i Natural Earth (ne_10m_admin_1_states_provinces 5.1.2), och Polen 1945–1952 visas med gränsen '
             '1953. Områden med strict i DISPUTED klipps bort eller läggs till också efter förenklingen. '
             'Västberlin och Östberlin 1949–1990 (#1731): Västberlins gräns kommer ur Verlauf der Berliner Mauer, 1989 (Geoportal '
             'Berlin, Datenlizenz Deutschland – Zero 2.0, tools/vastberlin.py) och klipps ur DDR; Östberlin är hela Berlin i Natural '
             'Earth admin 1 minus Västberlin och räknas till DDR. '
             'Rättningar efter #1730 (#1750): Saarområdet är klippt mot Tysklands gräns i Natural Earth, gränsen mellan DDR (och den '
             'sovjetiska zonen 1945–1948) och Västtyskland följer delstaterna i Natural Earth på båda sidor, Tysklands gräns mot '
             'Nederländerna och Polen följer Natural Earth, och Kaliningradområdet har Sovjetunionens gräns 1960 i Cliopatria. '
             'Äldre gränsfel kring Tyskland (#1755): Saarområdet är klippt mot Saarlands gräns i Natural Earth; gränsen mellan '
             'Frankrike och Tyskland följer Natural Earth 1930–1939 och gränsen mellan Tjeckoslovakien (Tjeckien) och Tyskland från '
             '1945; Nederländernas sida av gränsen mot Tyskland följer Natural Earth från 1950; Lindau ligger i Västtyskland från 1950 '
             'och i Tyskland; Kaliningradområdet har Rysslands gräns i Natural Earth från 1945. Områden med efter i DISPUTED klipps '
             'eller läggs till bara efter förenklingen. '
             'Bodensee, Basel, Vorarlberg, Kuriska näset och Ermland (#1771): gränserna mellan Tyskland, Schweiz, Österrike och Frankrike '
             'vid Bodensee och Basel och längs gränsen mellan Österrike och Tyskland följer Natural Earth från 1919; Polens och Litauens '
             'gränser mot Kaliningradområdet följer Natural Earth från 1945 (Polen utom det som Cliopatria räknar till Ryssland; Litauen från 1990, '
             'Kuriska näset i Sovjetunionen 1945–1989); gränsen mellan Frankrike och Schweiz följer Natural Earth från 1919 (Frankrikes sida 1919–1939 och från 1945); '
             'den amerikanska zonen (Bayern) och den sovjetiska (Sachsen och Thüringen) når 1945–1949 fram till gränserna mot '
             'Tjeckoslovakien, Polen och Österrike, och den franska (Baden-Württemberg) till Bodensee, med delstaternas gränser i Natural Earth. '
             'Sydsudan och Zanzibar (#1534): Sydsudan visas från självständigheten 2011 med sin gräns i Cliopatria 2014 (Cliopatria '
             'har landet först från 2014), Sudan 2011–2013 likaså med gränsen 2014, och gränsen mellan dem följer Cliopatrias ogenomskurna '
             'gränser; Unguja och Pemba (Zanzibar) hör till Tanzania från 1964, med öarnas gräns i Natural Earth. '
             'Östafrikas kust (#1787): Kenyas och Tanzanias land från Somalia till Rovuma och Unguja följer Natural Earth, och nära kusten '
             'också gränserna mellan Kenya och Tanzania och mot Somalia och Moçambique; marken går varje år till den stat som Cliopatria '
             'räknar den till, och kustremsan utanför Cliopatrias kust till den stat den har längst gräns mot (kust i DISPUTED). '
             'Sydkorea (#1500): Cliopatria räknar södra Korea till USA 1946–1966; kartan visar USA där bara 1946–1947 (den amerikanska '
             'militärregeringen till 15 augusti 1948) och Sydkorea från 1948, och gränsen mellan Sydkorea och Nordkorea följer '
             'Cliopatrias ogenomskurna gränser. '
             'Hainan (#1499): Cliopatria räknar ön till Republiken Kina (Taiwan) 1950–2023 och till Folkrepubliken Kina först från 1953; '
             'kartan visar ön som Folkrepubliken Kina från 1950, med Cliopatrias gräns för ön, och areaKm2 räknas med ändringen (yta i DISPUTED). '
             'Zhoushanön likaså (Folkrepubliken tog Zhoushan 17 maj 1950). '
             'Små stater (#722): tolv länder som Cliopatria saknar i nutid eller har fel gräns för har gränsen ur Natural Earth '
             '(ne_10m_admin_0_countries 5.1.1, public domain), från självständigheten, och polity.point = true: de visas som en punkt med namn.')
    if KUST_KLIPP:
        notes += (f' Kustriken (#1444, pilot): i {", ".join(KUST_KLIPP)} är havet som ligger mer än {KUST_MARGINAL} grader från kusten i '
                  'Natural Earth 1:10m (data/land-10m.json, public domain) bortklippt efter förenklingen (KUST_KLIPP i tools/riken.py, '
                  'i Oman bara på Arabiska halvön), så att kuststäder och småöar nära kusten står kvar. areaKm2 är ändå Cliopatrias yta.')
    # Delade gränser (#1765, steg 2): en mening per region, ur SHARED_REGIONS
    regs = []
    for region, reg in SHARED_REGIONS.items():
        names = ', '.join(i if isinstance(i, str) else f'{i[0]} ({i[1]})' for i in reg['groups'])
        scale = f', med x skalat med cos {reg["lat"]}° före förenklingen' if reg.get('lat') is not None else ''
        regs.append(f'{region}: {names}, perioder som börjar {reg["years"][0]}–{reg["years"][1]}, tolerans {reg["tol"]}{scale}')
    notes += (' Delade gränser (#1765): grannarna i en region förenklas tillsammans som en täckning (Visvalingam–Whyatt i '
              'shapely.coverage_simplify) i stället för var för sig, avrundade till '
              f'{SHARED_DECIMALS} decimaler, så att de har samma linje där de möts ({"; ".join(regs)}). En yta som två riken i en region '
              'delar i Cliopatria (till exempel Isle of Man vissa år) blir en egen bit i täckningen och ritas i båda.')
    # Med radslut sist, som filen i repot, så att en omkörning ger en tom diff (#1220)
    (out / 'index.json').write_text(json.dumps({'schema': 'historia-globen/empires-index@1', 'notes': notes, 'groups': index},
                                               ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
