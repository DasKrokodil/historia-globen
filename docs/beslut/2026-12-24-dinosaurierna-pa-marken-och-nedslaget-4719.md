# Dinosaurierna på marken, och nedslaget i slutet av turen (#4719)

Datum: 2026-12-24. Önskat av DasKrokodil efter att han provat turen på telefon. Bara i provläget `?prova=jorden`.

## Figurerna står på marken
- **Orsaken:** figuren lyftes 0,3 av sin egen längd från klotets yta, och skuggan följde med. Den lutades också mest mot skärmens uppåt i stället för rakt ut från klotet. Mitt på klotet märktes det lite, men när klotet vreds gled figuren ut utanför kanten.
- **Nu:** fötterna står på ytan vid fyndplatsen, uppåt är rakt ut från klotet, och skuggan är en egen form som följer markens rundning. Ses platsen nästan rakt uppifrån lutas figuren något mot skärmens uppåt, annars syns bara ryggen.
- **Vyn:** i steg med djur vänds klotet 18 grader söder om fyndplatsen, så att djuret står en bit ovanför mitten och ses snett från sidan. Kameran i turfilen är fortfarande fyndplatsen.

## Nedslaget
- **Det sista steget byggs om i stället för att ett tolfte läggs till:** det handlade redan om utdöendet, och två steg om samma sak vore en upprepning. Turen har alltså fortfarande elva steg.
- **Fakta** kommer bara ur `chicxulubkratern` och `krita-paleogen-utdoendet` i `data/jordens/handelser.json`: cirka 66 miljoner år, cirka 200 km, samtidigt så långt dateringarna kan visa, och asteroidnedslaget som *föreslagen* orsak. Inget om fåglar, asteroidens storlek eller att alla dinosaurier dog.
- **Platsen:** händelserna saknar koordinater. Därför används borrplats M0077 i kratern, 21,45° N 89,95° V, ur Pickersgill m.fl. 2026 (öppnad 2026-12-24). Den är vriden till kartsteget 65 med samma plattmodell som fyndplatserna: `python3 tools/forntida_rotation.py MAPP --punkt -89.95 21.45 --ma 65` ger 26,59° N 70,47° V.
- **Bilden är en illustration** (`js/jordens-nedslag.js`, egna former i kod, inget nytt beroende). Kortet säger att asteroidens storlek, väg och fart, explosionen och dammets spridning är påhittade för bilden, och att den inte är skalenlig.
- **Förloppet** tar tio sekunder: asteroiden kommer in, ett ljussken som tonar upp och ned en enda gång (inget blinkar), ringar över ytan, ett moln och damm som sprider sig över klotet. Sedan står bilden still. Knappen Spela igen spelar om det.
- **Lugn rörelse och minskad rörelse:** bara slutbilden visas, och knappen Spela igen finns inte.
