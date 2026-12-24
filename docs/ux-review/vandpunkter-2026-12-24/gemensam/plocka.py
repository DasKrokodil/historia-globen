"""Plockar vändpunkternas svenska texter och källor ur sajtens data. Kör från repots rot: python3 docs/ux-review/vandpunkter-2026-12-24/gemensam/plocka.py [git-ref]
`text` är ordagrant ur data/handelser/. Uppdelningen i `roster` (skiss 3) och `villkor` (skiss 4) är gjord för skisserna; skriptet stannar om ett
ord där inte finns i texten, så att inget läggs till."""
import json, pathlib, re, subprocess, sys
REF = sys.argv[1] if len(sys.argv) > 1 else None
las = lambda f: json.loads(subprocess.run(['git', 'show', f'{REF}:{f}'], capture_output=True, text=True, check=True).stdout if REF else pathlib.Path(f).read_text())
FIL = {'slaget-vid-marathon': 'fkr', 'slaget-vid-salamis': 'fkr', 'slaget-vid-waterloo': '1800-1899', 'slaget-vid-adwa': '1800-1899', 'kubakrisen': '1946-1979'}
# namn, resten av satsen
ROSTER = {
    'slaget-vid-marathon': [('Artikeln', 'Ett nederlag vid Marathon hade inneburit Atens fullständiga nederlag, eftersom ingen annan atensk armé fanns, och atenarna var troligen i underläge med minst två mot en.')],
    'slaget-vid-salamis': [('Artikeln', 'Xerxes behövde förstöra den allierade flottan för att kunna kringgå försvaret vid Korinthiska näset; lyckades det hade han goda utsikter att tvinga Grekland att ge upp, men undgick grekerna förstörelse kunde de i praktiken stoppa invasionen.')],
    'slaget-vid-waterloo': [('Roger Parkinson', 'anser att det är svårt att se hur Wellington kunde ha undvikit nederlag utan preussarna.'), ('Clausewitz', 'menade att slaget, om Napoleon hade anfallit på morgonen, sannolikt hade avgjorts innan preussarna kom.')],
    'slaget-vid-adwa': [('Artikeln', 'Den etiopiska armén, som beskrivs som nästan slut på krafter, kunde inte fortsätta kriget i Eritrea efter slaget.'), ('Historikern Carlo Conti Rossini', 'menade att etiopierna skulle ha besegrats om kriget hade pågått två veckor till.')],
    'kubakrisen': [('Graham Allison, 2012', 'skrev att president Kennedy under krisen bedömde risken för att det skulle eskalera till krig som mellan en på tre och fifty-fifty.')],
}
# villkoret, vad källan säger om det
VILLKOR = {
    'slaget-vid-marathon': [('Ett nederlag vid Marathon', 'Atens fullständiga nederlag')],
    'slaget-vid-salamis': [('Förstöra den allierade flottan', 'goda utsikter att tvinga Grekland att ge upp'), ('Undgick grekerna förstörelse', 'kunde de i praktiken stoppa invasionen')],
    'slaget-vid-waterloo': [('Utan preussarna', 'svårt att se hur Wellington kunde ha undvikit nederlag'), ('Om Napoleon hade anfallit på morgonen', 'sannolikt avgjorts innan preussarna kom')],
    'slaget-vid-adwa': [('Om kriget hade pågått två veckor till', 'etiopierna skulle ha besegrats')],
    'kubakrisen': [],
}
S = {x['id']: x for x in las('data/sources.json')['sources']}
ord_ = lambda s: set(re.findall(r'\w+', s.lower()))
ut = {}
for i, fil in FIL.items():
    e = next(x for x in las(f'data/handelser/{fil}.json')['events'] if x['id'] == i); tp = e['turningPoint']; text = tp['text']['sv']
    for namn, sats in ROSTER[i] + VILLKOR[i]:
        extra = ord_(namn + ' ' + sats) - ord_(text) - ({'artikeln'} if 'artikel' in text else set())
        assert not extra, (i, 'orden finns inte i texten', extra)
    ut[i] = {'titel': e['title']['sv'], 'text': text, 'kallor': [{'titel': S[k]['title'], 'url': S[k]['url']} for k in tp['sources']],
             'roster': ROSTER[i], 'villkor': VILLKOR[i], 'vem': {'slaget-vid-waterloo': 'Roger Parkinson och Clausewitz', 'slaget-vid-adwa': 'Carlo Conti Rossini', 'kubakrisen': 'Graham Allison, 2012'}.get(i, '')}
pathlib.Path(__file__).with_name('texter.json').write_text(json.dumps(ut, ensure_ascii=False, indent=1) + '\n')
