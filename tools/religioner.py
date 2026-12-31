#!/usr/bin/env python3
"""Bygger data/religions.json: religionerna som områden över hela tiden (#92, #118, #269).

Varje rike i Cliopatria har fått sin religion ur faktarutan på rikets Wikipedia-sida (raden
Religion). De texterna hämtades 2026-10-28 och står i religions.json under "polities" (fältet
"text", och "variants" där delar av samma rike i Cliopatria pekar på olika Wikipedia-sidor).
Skriptet läser alltså registret ur den befintliga religions.json, sorterar texten till en religion
(classify), räknar fram rikenas religion år för år och slår ihop områdena per religion i
ögonblicksbilder. Faktarutor ("facts"), symboler ("symbol", #271), kortfälten status och sensitivity och religionernas namn
och färger behålls som de är. Kort utan områden (tro utan stat, #2615) behålls oförändrade sist i listan.

Regler för ett rikes religion ett visst år (religion_at):
- En religion markerad som statlig eller officiell väljs först, även under en rubrik som "State religion:",
  "Official:" eller "State and majority" (OFFICIAL_HEADER, #1609); annars en över 50 procent eller
  under rubriken Majority; annars den enda som nämns (sure = true). Nämns flera utan markering
  väljs den först nämnda (sure = false).
- Riken med ett kontrollerat religionsbyte (conversion = {"religion": id, "since": år, "sources": [källor]}, med en valfri
  mening "note" per språk för rutan, #2162, beslut 2026-11-25) har den religionen från det året. Före året visas texten
  som vanligt, utom när texten redan gav samma religion (då visas ingen religion före bytet). Fältet ersätter det äldre
  christianSince och source (samma regel, religionen kristendom).
- Riken med en känd religion före kristnandet (before = {"religion": id, "sources": [källor], "until": år, "note": {...}}, #866,
  beslut 2026-12-19) har den religionen före bytet i conversion (till exempel germansk och nordisk religion i Danmark, Sverige och
  Norge före kristnandet), eller före "until" när riket saknar conversion. Området är alltid osäkert (sure = false): religionen
  är inte angiven i rikets faktaruta utan följer av källorna om kristnandet. Valfri mening "note" per språk för rutan.
- Ett handplockat val per rike (religionOverride = {"religion": id, "sources": [källor]}, #2140) ersätter religionen som
  texten gav, när en öppnad källa uttryckligen säger vilken religion faktarutans allmännare ord betyder (till exempel
  Zapotekernas "Polytheistic" = mesoamerikansk religion). Regeln och säkerheten (sure) är desamma som för texten, och årtalet (since)
  räknas ur texten före valet. Valet skrivs för hand i registret och behålls vid ombyggnad.
- Anger faktarutan ett årtal för religionen ("c. 200 AD", "from 6th century") gäller den därifrån (since).
- Procentsiffror i faktarutan kommer ofta från en nutida folkräkning och används bara från 1900,
  utom när faktarutan anger religionen som officiell utan årtal (till exempel Ryska imperiet).
- Från 1900 används Wikipedias tabell Religion by country för länder vars faktaruta saknar
  religion (modern).
- Kolonier och kolonialvälden (colonial = {"sources": [källor], "home": "europe" eller [[väst, syd, öst, nord], ...], "until": år},
  #4317, beslut 2026-12-21 fråga 7) får ingen religion: varken kolonialmaktens religion ur faktarutan eller en ärvd religion.
  Utan "home" gäller det hela rikets område (till exempel German Africa); med "home" bara delen utanför kolonialmaktens eget
  land (HOME_EUROPE eller rutorna), så att till exempel Kingdom of Portugal behåller sin religion i Portugal men inte i Angola.
  Med "until" gäller det bara till och med det året (Australien som brittisk dominion till 1939). Kolonialområdena tar bort
  arvet där de ligger (som ett rike med angiven religion), men visas inte: där står "uppgift saknas" i teckenförklaringen.
- Rikesdelar som Cliopatria har fel tas bort före allt annat (KLIPP, #2162): USA:s del över södra Vietnam 1967–2005,
  samma ruta som tools/riken.py klipper bort i rikeslagret (#2151).

- Säger faktarutan bara statsateism och ingen religion blir regeln "ingen religion" (#4376): riket får ingen religion och tar
  bort arvet där det ligger, som en koloni. En etapp i stages med "religion": null gör detsamma från sitt år (Nordkorea).
- Riken med etapper (stages = [{"since": år, "religion": id eller null, "sure": bool, "sources": [källor]}, ...], #4376) har
  etappens religion från dess år, när faktarutan själv anger etapper med årtal (Champa).

Arv (#269, gäller alla religioner utom i kolonier, se colonial ovan): ett område som har haft en religion behåller den när rikena
som följer där saknar religion i faktarutan (eller bara har en religion som enligt reglerna ovan
inte gäller det året), tills ett rike med en annan angiven religion täcker området. Arvet kräver att
ett rike i Cliopatria täcker platsen; utan rike försvinner området. Ärvda områden blir egna
ögonblicksbilder med "inherited": {"until": år, "from": [riken]}: religionen stod senast i
faktarutan för rikena i "from", i ögonblicksbilden som slutar året "until". De ritas som osäkra.
"polities" i en ärvd ögonblicksbild är rikena utan religion som täcker området.

Kör från projektets rot med Cliopatria-filen (cliopatria_polities_only_v021.geojson, CC BY 4.0), och därefter
tools/religioner_riken.py. Filen ligger i cliopatria.geojson.zip i version 0.2.1 på Zenodo
(https://zenodo.org/records/23128623); posten 13363121 är version 0.0.1 och ger andra riken. Med v0.2.1 ger en
ombyggnad samma innehåll som den incheckade filen (kontrollerat 2026-11-14, #1609):
    python3 tools/religioner.py <cliopatria.geojson>
    python3 tools/religioner_riken.py <cliopatria.geojson>
Kräver shapely (pip install shapely).
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

from shapely.geometry import mapping, shape
from shapely import STRtree
from shapely.errors import GEOSException
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cliopatria_ar import astronomiskt, las_cliopatria  # noqa: E402  (#1989)

ROOT = Path(__file__).resolve().parent.parent
TOL = 0.25       # förenkling i grader (Douglas-Peucker); rikena förenklas först med hälften
MIN_AREA = 0.05  # öar mindre än så här (kvadratgrader) tas bort
DEC = 1          # koordinater avrundas till 0.1 grad
INH_TOL = 0.3    # ärvda områden förenklas lite mer (de visas ändå som osäkra)
INH_MIN_AREA = 0.3  # och ärvda öar och rester mindre än så här (kvadratgrader) tas bort
SLIVER = 0.05    # ärvda områden "öppnas" med så här många grader, så att smala remsor längs gränser försvinner
GAP = 100        # ett område utan rike i Cliopatria minns sin religion så här många år
CENSUS_FROM = 1900  # procentsiffror (folkräkningar) och tabellen Religion by country används från detta år

# Rikesdelar som Cliopatria har fel (#2162): samma rutor som tools/riken.py klipper bort i rikeslagret, så att de inte heller
# ger någon religion här. (rikets namn, första år, sista år, ruta (väst, syd, öst, nord)). Cliopatrias USA-post 1967–2005
# har en del över södra Vietnam med Saigon, som annars räknades till kristendomen 1970–2009; rutan är VIETNAM_USA i
# tools/riken.py (#2151) och tests/religioner-test.py kontrollerar att de är lika när den finns där.
# Golden Horde 1503–1700 (#4376): Gyllene horden upphörde 1502 (*Golden Horde*, Wikipedia: "1242–1502", year_end 1502), men
# Cliopatrias post med samma namn ritar 1547–1695 ett område i Mongoliet och norra Kina. Det gav tengrism, som sedan ärvdes till
# Qingdynastin, Kuomintang, Kinas kommunistparti, Mongoliska folkrepubliken och Sovjetunionen. Hela området tas bort de åren.
KLIPP = [('United States of America', 1967, 2005, (103.0, 8.0, 110.5, 17.6)),
         ('Golden Horde', 1503, 1700, (-180.0, -90.0, 180.0, 90.0))]


def klipp(name, a, b, geometry):
    """Rikets område utan rutorna i KLIPP för perioden a–b (shapely-geometri). En period som bara delvis ligger inom
    en rutas år är ett fel, eftersom rutan då skulle gälla fel år."""
    for namn, fran, till, (w, s, e, n) in KLIPP:
        if namn != name or b < fran or a > till:
            continue
        if a < fran or b > till:
            raise ValueError(f'{name} {a}–{b} ligger bara delvis inom {fran}–{till}')
        ruta = shape({'type': 'Polygon', 'coordinates': [[(w, s), (e, s), (e, n), (w, n), (w, s)]]})
        geometry = geometry.difference(ruta)
    return geometry

# Kolonialmaktens eget land för "home": "europe" i colonial (#4317): Europa utan Nordafrika, Cypern och Malta, med Atlantöarna
# Azorerna, Madeira och Kanarieöarna. Rutor (väst, syd, öst, nord) i grader; Afrikas nordligaste udde ligger på 37,3 grader nord.
HOME_EUROPE = [(-25.0, 37.5, 60.0, 72.0),    # Europa norr om 37,5 grader (Afrika når inte dit)
               (-10.0, 35.95, -1.5, 37.5),   # södra Iberiska halvön (Tanger och Ceuta ligger söder om 35,95)
               (12.0, 36.6, 15.7, 37.5),     # Sicilien (Kap Bon i Tunisien ligger väster om 12 grader öst)
               (19.5, 34.7, 29.7, 37.5),     # södra Grekland, Kreta och Egeiska öarna
               (-32.0, 27.5, -13.3, 40.0)]   # Azorerna, Madeira och Kanarieöarna (Afrikas kust ligger öster om 13,3 grader väst)


def boxes(rutor):
    return unary_union([shape({'type': 'Polygon', 'coordinates': [[(w, s), (e, s), (e, n), (w, n), (w, s)]]})
                        for w, s, e, n in rutor])


def colonial(name, col):
    """(hemlandets område eller None, sista år eller None) för ett rikes colonial (#4317). Kastar ValueError när källa saknas,
    "home" varken är "europe" eller en lista med rutor, eller "until" inte är ett heltal, så att ett trasigt val stoppar bygget."""
    srcs = col.get('sources')
    if not isinstance(srcs, list) or not srcs or not all(isinstance(x, str) and x for x in srcs):
        raise ValueError(f'{name}: colonial saknar sources (minst en källa i sources.json)')
    home = col.get('home')
    if home == 'europe':
        home = boxes(HOME_EUROPE)
    elif home is not None:
        if not (isinstance(home, list) and home and all(isinstance(b, list) and len(b) == 4 and b[0] < b[2] and b[1] < b[3]
                                                       and all(isinstance(v, (int, float)) for v in b) for b in home)):
            raise ValueError(f'{name}: colonial.home {home!r} är varken "europe" eller rutor [väst, syd, öst, nord]')
        home = boxes(home)
    until = col.get('until')
    if until is not None and (not isinstance(until, int) or isinstance(until, bool)):
        raise ValueError(f'{name}: colonial.until {until!r} är inget år (heltal)')
    return home, until

# (id, svenskt namn, färg, mönster). Ordningen avgör vid lika träff.
RELIGIONS = [
    ('kristendom', 'Kristendom', '#6f3fb8', r'christian|catholic|orthodox|protestant|luther|anglican|calvin|\barian|coptic|nestorian|church of|apostolic|presbyter|methodist|baptist|evangelic|tewahedo|miaphysit|chalcedon|hussit|reformed|episcopal'),
    ('islam', 'Islam', '#1f8a5b', r'islam|muslim|sunni|shia|shi.a|shiʿ|ibadi|zaydi|ismaili|sufi|alevi|bektash|kharij'),
    ('judendom', 'Judendom', '#2b62b8', r'juda|jewish|jews\b'),
    ('zoroastrism', 'Zoroastrism', '#d4782a', r'zoroastr|mazda'),
    ('manikeism', 'Manikeism', '#8a6d3b', r'manich'),
    ('buddhism', 'Buddhism', '#e0a100', r'buddh|theravada|mahayana|vajrayana|lamais|\bzen\b'),
    ('hinduism', 'Hinduism', '#c2334d', r'hindu|vaishnav|shaiv|vedic|brahman|smarta'),
    ('jainism', 'Jainism', '#b0569a', r'jain'),
    ('sikhism', 'Sikhism', '#e2603a', r'sikh'),
    ('kinesisk', 'Kinesisk religion (konfucianism, daoism)', '#a8322a', r'confuci|taois|daois|chinese folk|heaven worship|neo-confuci'),
    ('shinto', 'Shinto', '#d95f8c', r'shint|shinbutsu'),
    ('tengrism', 'Tengrism', '#4c9fb5', r'tengri'),
    ('egyptisk', 'Fornegyptisk religion', '#b8912e', r'egyptian religion|ancient egyptian|religion of ancient egypt|kemetism'),
    ('mesopotamisk', 'Mesopotamisk religion', '#7a5c2e', r'mesopotamian|ashurism|sumerian|babylonian religion|assyrian religion'),
    ('grekromersk', 'Grekisk och romersk religion', '#3f7f9f', r'greek religion|greek polythe|hellenis|ancient greek|roman religion|roman pagan|roman polythe|imperial cult|greco-roman|olympian'),
    ('fenicisk', 'Fenicisk och punisk religion', '#7c3d6b', r'punic|phoenician|canaanite'),
    ('germansk', 'Germansk och nordisk religion', '#5a7d3a', r'germanic|anglo-saxon pagan|norse|odin'),
    ('slavisk', 'Slavisk religion', '#5b6fa0', r'slavic'),
    ('keltisk', 'Keltisk religion', '#2f8f7a', r'celtic|druid'),
    ('mesoamerikansk', 'Mesoamerikansk religion', '#9c5b2e', r'aztec|maya|mesoameric|mexica'),
    ('andinsk', 'Andinsk religion', '#6d8a2c', r'inca|andean'),
    # Traditioner som faktarutan namnger (#4317, beslut 2026-12-22): egen post bara där källan säger vilken tradition det är.
    # De står före afrikansk och folkreligion, så att de vinner över samlingsposternas allmännare ord.
    ('yoruba', 'Yorubareligion', '#8a3f55', r'yoruba'),
    ('akan', 'Akanreligion', '#c06a5a', r'\bakan\b'),
    ('kushitisk', 'Kushitisk religion', '#6b4f8c', r'kushite'),
    ('georgisk', 'Förkristen georgisk religion', '#3d6e6a', r'georgian pagan'),
    ('sydarabisk', 'Sydarabisk religion', '#9f6f8f', r'south arabian'),
    ('koreansk', 'Koreansk schamanism (musok)', '#3a7d5f', r'musok|korean ethnic folk|korean shaman'),
    ('afrikansk', 'Traditionell afrikansk religion (vilken framgår inte av källan)', '#8f4a2a', r'traditional african|african traditional|vodun|bantu'),
    ('bahai', 'Bahá’í', '#4a7ba8', r'bahá|bahai'),
    ('folkreligion', 'Övriga traditionella religioner (olika traditioner)', '#7f7f6a', r'shaman|musok|animis|pagan|polythe|folk religion|traditional religion|indigenous'),
]
COMPILED = [(i, re.compile(p, re.I)) for i, _, _, p in RELIGIONS]
NONE = re.compile(r'irreligi|no religion|none\b|atheis|secular|unaffiliated', re.I)
# Ingen religion (#4376): faktarutan säger bara statsateism ("State atheism (official)", "Secular state (de jure) ; State atheism
# (de facto)") och nämner ingen religion. "Secular state" ensamt räknas inte: det säger bara att staten saknar statsreligion.
NO_RELIGION = re.compile(r'irreligi|no religion|atheis', re.I)
MARK = re.compile(r'\bstate\b|official|state religion', re.I)
PRE = re.compile(r'\bpre-?\s*(islamic|christian|buddhist|hindu|zoroastrian)', re.I)
SPLIT = re.compile(r';|,(?![^()]*\))')
# Årtal för den valda religionen ("Christianity c. 200 AD", "(from 6th century)"). "State religion from" gäller bara statusen.
SINCE = re.compile(r'(?:\b(?:from|after|since)\s+c?\.?\s*|\bc\.\s*)(\d{3,4})(?:\s*(?:AD|CE))?\b|\b(?:from|after)\s+(\d{1,2})(?:st|nd|rd|th)\s+century', re.I)
OFFICIAL_FROM = re.compile(r'(?:state religion|official)[^;]*?\bfrom\s+(\d{3,4})', re.I)
# Rubrik för officiell religion (#1609): ett stycke som bara består av rubrikord och börjar med "state" eller
# "official", med eller utan "religion" och kolon: "State religion:", "Official religions", "Official:", "Official",
# "State and majority", "State and official religion". Religionen står i nästa stycke. "Official, and majority:"
# delas vid kommat och ger stycket "Official". Inte rubriker: "Majority:" ensamt (regeln majoritet), "Unofficial:",
# "Official languages" och "(official)" efter en religion (det fångas av MARK i samma stycke som religionen).
OFFICIAL_HEADER = re.compile(r'(?:state|official)(?:\s*(?:,\s*)?(?:and\s+)?(?:state|official|majority))*'
                             r'(?:\s+religions?)?\s*:?', re.I)


def match(seg):
    seg = PRE.sub('', seg)  # "Pre-Islamic Arabian religions" är inte islam
    for i, rx in COMPILED:
        if rx.search(seg):
            return i
    return None


def classify(text):
    """Faktarutans text -> (religionens id eller None, säker, regel)."""
    if not text:
        return None, False, 'saknas'
    segs = [s.strip() for s in SPLIT.split(text) if s.strip()]
    found = [(k, r, s) for k, s in enumerate(segs) for r in [match(s)] if r]
    # Ingen religion (#4376): faktarutan säger bara statsateism (ingen religion nämns). En nutida majoritet utan religion
    # ("58% no religion") räknas inte: den gäller i dag, inte 1900.
    if not found and NO_RELIGION.search(text):
        return None, True, 'ingen religion'
    if not found:
        return None, False, 'okänd'
    # En markerad statsreligion vinner, även om den inte står först
    for k, r, s in found:
        if MARK.search(s) and not NONE.search(s):
            return r, True, 'officiell'
    # Rubriken "State religion:", "Official:", "State and majority" och liknande: nästa religion efter rubriken
    for k, s in enumerate(segs):
        if OFFICIAL_HEADER.fullmatch(s):
            after = [f for f in found if f[0] > k]
            if after:
                return after[0][1], True, 'officiell'
    # Majoritet: första religionen över 50 procent, "(majority)" eller rubriken "Majority:"
    k0, r0, s0 = found[0]
    pct = re.match(r'\s*([\d.]+)\s*%', s0)
    if pct and float(pct.group(1)) > 50:
        return r0, True, 'majoritet'
    for k, r, s in found:
        if re.search(r'\(\s*(majority|prevailing|predominant)', s, re.I):
            return r, True, 'majoritet'
    for k, s in enumerate(segs):
        if re.match(r'majority\s*:?', s, re.I):
            after = [f for f in found if f[0] >= k]
            if after:
                return after[0][1], True, 'majoritet'
    if len({r for _, r, _ in found}) == 1:
        return r0, True, 'enda'
    return r0, False, 'först nämnd'


def since(text, rel):
    """Årtal i faktarutan för den valda religionen, eller None."""
    if not rel:
        return None
    seg = next((s.strip() for s in SPLIT.split(text) if s.strip() and match(s) == rel), '')
    m = SINCE.search(seg)
    if not m or re.search(r'state religion from|official', seg, re.I):
        return None
    return int(m.group(1)) if m.group(1) else (int(m.group(2)) - 1) * 100 + 1


RELIGION_IDS = {i for i, *_ in RELIGIONS}


def override_religion(name, override):
    """Religionen i ett rikes handplockade val (religionOverride, #2140). Kastar ValueError när valet saknar en känd
    religion eller en källa, så att ett trasigt val stoppar bygget i stället för att tyst ge fel karta."""
    rel = override.get('religion')
    if rel not in RELIGION_IDS:
        raise ValueError(f'{name}: religionOverride.religion {rel!r} är ingen religion i RELIGIONS')
    srcs = override.get('sources')
    if not isinstance(srcs, list) or not srcs or not all(isinstance(x, str) and x for x in srcs):
        raise ValueError(f'{name}: religionOverride saknar sources (minst en källa i sources.json)')
    return rel


def conversion(name, conv):
    """(religion, år) i ett rikes religionsbyte (conversion, #2162). Kastar ValueError när bytet saknar en känd religion,
    ett år (heltal) eller en källa, eller när meningen note saknar svenska, så att ett trasigt byte stoppar bygget."""
    rel = conv.get('religion')
    if rel not in RELIGION_IDS:
        raise ValueError(f'{name}: conversion.religion {rel!r} är ingen religion i RELIGIONS')
    since = conv.get('since')
    if not isinstance(since, int) or isinstance(since, bool):
        raise ValueError(f'{name}: conversion.since {since!r} är inget år (heltal)')
    srcs = conv.get('sources')
    if not isinstance(srcs, list) or not srcs or not all(isinstance(x, str) and x for x in srcs):
        raise ValueError(f'{name}: conversion saknar sources (minst en källa i sources.json)')
    note = conv.get('note')
    if note is not None and not (isinstance(note, dict) and isinstance(note.get('sv'), str) and note['sv']):
        raise ValueError(f'{name}: conversion.note saknar svensk text')
    return rel, since


def before_religion(name, before, conv):
    """(religion, år) i ett rikes religion före kristnandet (before, #866). Året är bytets år (conversion.since) när riket har ett
    byte, annars valfritt "until" (None = hela rikets tid). Kastar ValueError när religionen är okänd, källa saknas eller
    "until" saknar mening (inget byte och inget heltal), eller när note saknar svenska."""
    rel = before.get('religion')
    if rel not in RELIGION_IDS:
        raise ValueError(f'{name}: before.religion {rel!r} är ingen religion i RELIGIONS')
    srcs = before.get('sources')
    if not isinstance(srcs, list) or not srcs or not all(isinstance(x, str) and x for x in srcs):
        raise ValueError(f'{name}: before saknar sources (minst en källa i sources.json)')
    until = conv[1] if conv else before.get('until')
    if until is not None and (not isinstance(until, int) or isinstance(until, bool)):
        raise ValueError(f'{name}: before.until {until!r} är inget år (heltal)')
    note = before.get('note')
    if note is not None and not (isinstance(note, dict) and isinstance(note.get('sv'), str) and note['sv']):
        raise ValueError(f'{name}: before.note saknar svensk text')
    return rel, until


def stages(name, st):
    """[(år, religion eller None, säker), ...] i ett rikes etapper (stages, #4376), sorterade på år. Varje etapp gäller från sitt år
    (since) till nästa etapps år; före den första gäller faktarutans text som vanligt. Fältet används när faktarutan själv anger
    religionen i etapper med årtal ("Before 5th century: …; From 5th century: …; From 16th century: …"), som regeln först nämnd
    annars läser som en enda religion över hela tiden. Kastar ValueError när en etapp saknar år, säkerhet eller källa, eller har en
    okänd religion, så att ett trasigt val stoppar bygget."""
    if not isinstance(st, list) or not st:
        raise ValueError(f'{name}: stages är ingen lista med etapper')
    out = []
    for e in st:
        rel, since, sure, srcs = e.get('religion'), e.get('since'), e.get('sure'), e.get('sources')
        if rel is not None and rel not in RELIGION_IDS:
            raise ValueError(f'{name}: stages.religion {rel!r} är ingen religion i RELIGIONS')
        if not isinstance(since, int) or isinstance(since, bool):
            raise ValueError(f'{name}: stages.since {since!r} är inget år (heltal)')
        if not isinstance(sure, bool):
            raise ValueError(f'{name}: stages.sure {sure!r} är inte true eller false')
        if not isinstance(srcs, list) or not srcs or not all(isinstance(x, str) and x for x in srcs):
            raise ValueError(f'{name}: stages saknar sources (minst en källa i sources.json)')
        out.append((since, rel, sure))
    return sorted(out)


def steps():
    """Ögonblicksbildernas startår: tätare ju närmare nutiden. Stegen räknas i Cliopatrias år (3400 f.Kr., 3300 f.Kr. …,
    år 0, 50, 100 …) och lämnas som astronomiska år, så att 3400 f.Kr. blir -3399 (#1989)."""
    y = -3400
    while y <= 2024:
        yield astronomiskt(y)
        y += 100 if y < 0 else 50 if y < 1500 else 25 if y < 1900 else 10


def rnd(o):
    if isinstance(o, (list, tuple)):
        if o and isinstance(o[0], (int, float)):
            return [round(o[0], DEC), round(o[1], DEC)]
        return [rnd(x) for x in o]
    return o


def overlap(a, b):
    """Ytan där två områden överlappar. GEOS kan ge upp för vissa ogiltiga geometrier; då lagas de först med buffer(0)."""
    try:
        return a.intersection(b).area
    except GEOSException:
        return a.buffer(0).intersection(b.buffer(0)).area


def polys(g):
    """Ytorna i ett område, som lista."""
    return list(g.geoms) if hasattr(g, 'geoms') else [g]


def clean(u, tol=TOL, min_area=MIN_AREA):
    """Förenklar ett område för utdata och tar bort små öar."""
    u = u.simplify(tol, preserve_topology=True)
    if u.is_empty:
        return None
    if u.geom_type == 'MultiPolygon':
        u = unary_union([q for q in u.geoms if q.area > min_area] or [max(u.geoms, key=lambda q: q.area)])
    if u.geom_type == 'GeometryCollection':
        u = unary_union([q for q in u.geoms if q.geom_type in ('Polygon', 'MultiPolygon') and q.area > min_area])
    if u.is_empty or u.area < min_area or u.geom_type not in ('Polygon', 'MultiPolygon'):
        return None
    gm = mapping(u)
    return {'type': gm['type'], 'coordinates': rnd(gm['coordinates'])}


def merge(snaps):
    """Slår ihop en ögonblicksbild med föregående när allt utom tiden är likadant och de följer direkt på varandra."""
    out, last = [], {}
    for s in snaps:
        key = json.dumps({k: v for k, v in s.items() if k not in ('start', 'end')}, sort_keys=True)
        prev = last.get(key)
        if prev is not None and prev['end'] + 1 == s['start']:
            prev['end'] = s['end']
            continue
        out.append(s)
        last[key] = s
    return out


class Row:
    """En period av ett rike i Cliopatria med uppgifterna om religion."""
    __slots__ = ('a', 'b', 'name', 'g', 'text', 'rel', 'sure', 'rule', 'conv', 'before', 'stages', 'modern', 'since', '_s', 'part',
                 'col')

    def __init__(self, props, geometry, rec, entry, part=None, col=None):
        self.a, self.b, self.name, self.g = props['FromYear'], props['ToYear'], props['Name'], geometry
        self.text = rec.get('text')
        self.rel, self.sure, self.rule = classify(self.text)
        self.conv = conversion(entry['name'], entry['conversion']) if 'conversion' in entry else None  # (religion, år)
        self.before = before_religion(entry['name'], entry['before'], self.conv) if 'before' in entry else None  # (religion, år)
        self.stages = stages(entry['name'], entry['stages']) if 'stages' in entry else None  # [(år, religion, säker)]
        self.modern = rec.get('modern') if self.rule in ('saknas', 'okänd') else None
        self.since = since(self.text, self.rel)
        override = entry.get('religionOverride')
        if override:  # handplockat val med källa (#2140): ersätter religionen som texten gav, inte regeln eller säkerheten
            self.rel = override_religion(entry['name'], override)
        # Kolonier (#4317): part = ('in' eller 'out', hemlandets område) delar riket i hemland och kolonier; col = None för ett
        # område som inte är koloni, annars (sista år eller None) för kolonialdelen
        self.part, self.col = part, col
        self._s = None

    def shape(self):
        if self._s is None:
            g = klipp(self.name, self.a, self.b, shape(self.g).buffer(0))
            if self.part:
                side, home = self.part
                g = g.intersection(home) if side == 'in' else g.difference(home)
                if g.geom_type == 'GeometryCollection':  # bara ytor, inte linjer och punkter längs rutornas kanter
                    g = unary_union([q for q in g.geoms if q.geom_type in ('Polygon', 'MultiPolygon')])
            self._s = g.simplify(TOL / 2, preserve_topology=True)
        return self._s

    def colonial_at(self, y):
        """Är det här området en koloni året y (#4317)? Då får det ingen religion och ärver ingen."""
        return self.col is not None and (self.col[0] is None or y <= self.col[0])

    def none_at(self, y):
        """Säger faktarutan att riket inte har någon religion året y (#4376, regeln "ingen religion")? Då visas inget område,
        och riket tar bort arvet där det ligger, som en koloni. Procentsiffror gäller som vanligt bara från CENSUS_FROM."""
        if self.stages and y >= self.stages[0][0]:  # en etapp utan religion: källan säger ingen religion från det året (Nordkorea)
            return [e for e in self.stages if e[0] <= y][-1][1] is None
        return self.rule == 'ingen religion' and ('%' not in (self.text or '') or y >= CENSUS_FROM)

    def religion_at(self, y):
        """(religion, säker) det här året, eller (None, False) om faktarutan inte anger någon som gäller då."""
        if self.modern and y >= CENSUS_FROM:
            return self.modern['religion'], self.modern['majority']
        if self.stages and y >= self.stages[0][0]:  # etapper ur faktarutan (#4376): den senaste etappen som har börjat
            _, rel, sure = [e for e in self.stages if e[0] <= y][-1]
            return rel, sure if rel else False
        if self.before and (self.before[1] is None or y < self.before[1]):
            return self.before[0], False  # religionen före kristnandet (#866): alltid osäker, följer av källorna om kristnandet
        text = self.text or ''
        if '%' in text and y < CENSUS_FROM and not (self.conv and y >= self.conv[1]):
            # Procentsiffror: en folkräkning, ofta nutida. Undantag: religionen anges som officiell utan årtal.
            off = OFFICIAL_FROM.search(text)
            if not (self.rule == 'officiell' and (not off or y >= int(off.group(1)))):
                return None, False
        if self.conv:
            rel, year = self.conv
            if y >= year:
                return rel, True
            if self.rel == rel:
                return None, False
        if self.since and y < self.since:
            return None, False
        return self.rel, (self.sure if self.rel else False)  # "ingen religion" är säker men har ingen religion


def main():
    path = ROOT / 'data/religions.json'
    old = json.loads(path.read_text())
    register = {p['name']: p for p in old['polities']}
    old_rel = {r['id']: r for r in old['religions']}
    src = las_cliopatria(sys.argv[1])  # Cliopatrias -N (N f.Kr.) blir astronomiskt 1 - N (#1989)

    rows, missing = [], set()
    for f in src['features']:
        p = f['properties']
        if p['Type'] != 'POLITY':
            continue
        entry = register.get(p['Name'])
        if entry is None:
            missing.add(p['Name'])
            entry = {'name': p['Name'], 'wikipedia': None, 'text': None}
            register[p['Name']] = entry
        rec = entry.get('variants', {}).get(p['Wikipedia'], entry)
        if 'colonial' in entry:  # kolonier (#4317): hela riket, eller hemlandet och kolonierna som två delar
            home, until = colonial(entry['name'], entry['colonial'])
            if home is None:
                rows.append(Row(p, f['geometry'], rec, entry, col=(until,)))
            else:
                rows.append(Row(p, f['geometry'], rec, entry, part=('in', home)))
                rows.append(Row(p, f['geometry'], rec, entry, part=('out', home), col=(until,)))
        else:
            rows.append(Row(p, f['geometry'], rec, entry))
    if missing:
        print('nya riken utan text i registret (räknas som saknas):', sorted(missing))

    # Registret: regel, vald religion och årtal räknas om ur texten (första perioden av riket)
    polities = {}
    for r in rows:
        if r.name in polities:
            continue
        e = register[r.name]
        info = {'name': r.name, 'wikipedia': e.get('wikipedia'), 'text': r.text, 'religion': r.rel, 'rule': r.rule}
        if r.since:
            info['since'] = r.since
        if r.modern:
            info['modern'] = r.modern
        for k in ('conversion', 'before', 'stages', 'religionOverride', 'colonial', 'variants'):
            if k in e:
                info[k] = e[k]
        polities[r.name] = info

    years = list(steps())
    out = {i: [] for i, *_ in RELIGIONS}
    # Minnet för arvet: religion -> lista med (until, rikets namn, område, seen). Ett område per rike som senast
    # angav religionen där. seen = sista året då ett rike täckte området; utan rike glöms det efter GAP år.
    memory = {i: [] for i, *_ in RELIGIONS}
    for idx, y in enumerate(years):
        end = years[idx + 1] - 1 if idx + 1 < len(years) else 2024
        live = [r for r in rows if r.a <= y <= r.b and not r.shape().is_empty]
        groups, blank, colonies = {}, [], []
        for r in live:
            if r.colonial_at(y) or r.none_at(y):  # koloni (#4317) eller ingen religion (#4376): inget område, arvet tas bort
                colonies.append(r)
                continue
            rel, sure = r.religion_at(y)
            if rel:
                groups.setdefault((rel, sure), []).append(r)
            else:
                blank.append(r)
        for (rel, sure), rs in groups.items():
            g = clean(unary_union([r.shape() for r in rs]))
            if g:
                out[rel].append({'start': y, 'end': end, 'sure': sure, 'polities': sorted({r.name for r in rs}), 'geometry': g})
        # Riken med angiven religion tar bort arvet där de ligger, och kolonier också (#4317). Små öar räknas inte, eftersom de
        # inte ritas.
        decl_parts = [q for r in [r for rs in groups.values() for r in rs] + colonies for q in polys(r.shape())
                      if q.area > MIN_AREA]
        blank_shapes = [r.shape() for r in blank]
        decl_tree, blank_tree = STRtree(decl_parts), STRtree(blank_shapes)

        def under(g, tree, parts):
            idx = tree.query(g, predicate='intersects')
            return unary_union([parts[i] for i in idx]) if len(idx) else None

        new_memory = {i: [] for i in memory}
        for rel, pieces in memory.items():
            kept = {}
            for until, name, g, seen in pieces:
                d = under(g, decl_tree, decl_parts)
                if d is not None:
                    g = g.difference(d)
                if g.is_empty or g.area < 0.01:
                    continue
                c = under(g, blank_tree, blank_shapes)
                h = g.intersection(c) if c is not None else None
                if h is not None and h.area >= 0.01:
                    new_memory[rel].append((until, name, h, end))
                    kept.setdefault(until, []).append((name, h))
                rest = g.difference(c) if c is not None else g
                if rest.area >= 0.01 and y - seen <= GAP:
                    new_memory[rel].append((until, name, rest, seen))
            for until, parts in sorted(kept.items()):
                shown_all = unary_union([h for _, h in parts]).buffer(-SLIVER).buffer(SLIVER)
                # "from" räknas per sammanhängande område (#4376): förut slogs rikena ihop över hela världen när religionen och
                # året var desamma, så att till exempel Gojoseon och Nabataeerna stod som ursprung för samma område. Områden med
                # samma ursprung blir en ögonblicksbild.
                by_from = {}
                for q in polys(shown_all):
                    frm = tuple(sorted({n for n, h in parts if overlap(h, q) > MIN_AREA / 5}
                                       or {n for n, h in parts if h.intersects(q)} or {n for n, _ in parts}))
                    by_from.setdefault(frm, []).append(q)
                for frm, qs in sorted(by_from.items()):
                    shown = unary_union(qs)
                    g = clean(shown, INH_TOL, INH_MIN_AREA)
                    if not g:
                        continue
                    idx = blank_tree.query(shown, predicate='intersects')
                    names = sorted({blank[i].name for i in idx if blank[i].shape().intersection(shown).area > MIN_AREA / 5})
                    if not names:
                        continue
                    out[rel].append({'start': y, 'end': end, 'sure': False, 'inherited': {'until': until, 'from': list(frm)},
                                     'polities': names, 'geometry': g})
        for (rel, sure), rs in groups.items():
            for r in rs:
                new_memory[rel].append((end, r.name, r.shape(), end))
        memory = new_memory

    rels = []
    for i, name, color, _ in RELIGIONS:
        snaps = merge(sorted(out[i], key=lambda s: (s['start'], 'inherited' in s, not s['sure'], s.get('inherited', {}).get('until', 0))))
        if not snaps:
            continue
        r = {'id': i, 'name': old_rel.get(i, {}).get('name', {'sv': name}), 'color': old_rel.get(i, {}).get('color', color)}
        # Symbolen (#271, ikonfil i img/icons/), faktarutan och kortfälten status och sensitivity (#2615) skrivs för hand och behålls
        for key in ('symbol', 'status', 'sensitivity', 'facts'):
            if key in old_rel.get(i, {}):
                r[key] = old_rel[i][key]
        r['snapshots'] = snaps
        rels.append(r)
    # Tro utan stat som kort (#2615, beslut 2026-12-03): poster utan snapshots skrivs för hand och behålls oförändrade, sist
    built = {r['id'] for r in rels}
    rels += [r for r in old['religions'] if not r.get('snapshots') and r['id'] not in built]

    notes = ('Religioner som områden (lagertyp område). Varje rike i Cliopatria (CC BY 4.0) har fått sin officiella religion '
             'eller huvudreligion ur faktarutan på rikets Wikipedia-sida (raden Religion), kontrollerat 2026-10-28. Regler: en religion '
             'markerad som statlig eller officiell väljs först; annars en religion över 50 procent eller under rubriken Majority; annars '
             'den enda religionen som nämns (sure = true). Där flera religioner nämns utan att någon är markerad väljs den först nämnda '
             '(regel "först nämnd", sure = false), och området visas ljusare med streckad kant. För riken med ett kontrollerat '
             'religionsbyte med källa (conversion: religion, since, sources, #2162) visas den religionen från det året, till exempel '
             'kristendomen efter kristnandet och islam i Ghanariket från 1076. Riken med en religion före kristnandet med källa (before: religion, '
             'sources, until, #866) visas med den religionen före bytet, osäkert (sure = false), till exempel germansk och nordisk religion '
             'i Danmark, Sverige och Norge före kristnandet. Ett handplockat val med källa (religionOverride, #2140) ersätter '
             'religionen som faktarutans text gav när en öppnad källa uttryckligen säger vilken religion faktarutans ord betyder; '
             'regeln och säkerheten är desamma som för texten. '
             'Områdena är sammanslagna per religion i ögonblicksbilder (start–end) och förenklade (0.25 grader, avrundat till 0.1 grad). '
             'polities listar varje rike med Wikipedia-sida, faktarutans text, vald religion och regel (variants: texten för delar av '
             'riket som i Cliopatria pekar på en annan Wikipedia-sida). Lagret visar rikenas religion, '
             'inte var alla troende bodde. Från 1900 används Wikipedias tabell Religion by country (Pew) för länder vars faktaruta saknar '
             'religion: den största religionen väljs, och den räknas som säker om den har över 50 procent (modern i polities). '
             'Faktarutor med procentsiffror (ofta nutida folkräkningar) används bara från 1900, utom när religionen anges som officiell '
             'utan årtal. Anger faktarutan ett årtal för den valda religionen (till exempel "c. 200 AD" eller "from 6th century") visas '
             'religionen först från det året (since i polities). Arv (#269): ett område som har haft en religion behåller den när '
             'rikena som följer där inte anger någon religion som gäller, tills ett rike med en annan angiven religion täcker området. '
             'Sådana områden har inherited (until = sista året religionen stod i faktarutan där, from = de rikena) och visas som osäkra. '
             'Kolonier (#4317, beslut 2026-12-21): kolonier och kolonialvälden med colonial i polities (sources, home, until) får '
             'ingen religion, varken kolonialmaktens religion ur faktarutan eller en ärvd religion, eftersom kolonialmaktens religion '
             'inte säger något om befolkningens tro. Med home gäller det bara delen utanför kolonialmaktens eget land ("europe" = '
             'Europa utan Nordafrika, Cypern och Malta, med Azorerna, Madeira och Kanarieöarna), med until bara till och med det året. '
             'Där visas inget område (uppgift saknas), och arvet tas bort. '
             'Ingen religion (#4376): säger faktarutan bara statsateism (regel "ingen religion"), eller har riket en etapp utan religion, '
             'får riket ingen religion och ärver ingen. Etapper (stages, #4376): anger faktarutan religionen i etapper med årtal gäller '
             'varje etapp från sitt år. Samlingsposterna (#4317, beslut 2026-12-22): en tradition får egen post bara där faktarutan '
             'namnger den; afrikansk och folkreligion samlar resten och säger det i namnet. '
             'Ändring av Cliopatria (#2162): USA-postens del över södra Vietnam 1967–2005 (103,0–110,5 grader öst, 8,0–17,6 nord) '
             'är borttagen, som i rikeslagret (#2151). '
             'Byggt med tools/religioner.py.')
    doc = {'schema': 'historia-globen/religions@3', 'notes': notes, 'religions': rels,
           'polities': sorted(polities.values(), key=lambda p: p['name'])}
    # Besläktat (related, #5603) skrivs för hand och behålls, på samma plats i filen
    if old.get('related'):
        doc = {k: v for key in doc for k, v in ([(key, doc[key]), ('related', old['related'])] if key == 'religions' else [(key, doc[key])])}
    path.write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')))
    print('regler', dict(Counter(p['rule'] for p in polities.values())))
    print('religioner', [(r['id'], len(r.get('snapshots') or []), sum('inherited' in s for s in r.get('snapshots') or [])) for r in rels])
    print(f'{path.stat().st_size // 1000} kB')


if __name__ == '__main__':
    main()
