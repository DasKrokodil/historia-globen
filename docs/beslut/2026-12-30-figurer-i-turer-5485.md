# 3D-figurerna Herakles och Tor visas i sina turer (#5485)

## DasKrokodils ord
I tråden 2026-12-30: "Ja på 3:an." Trean var: ska Herakles och Tor visas i turen medan steget pågår (figurerna kopplas till turerna)?

## Beslut
- Ett nytt **valfritt fält per tursteg**, `figur`, i `data/turer/<id>.json`. Värdet är id för ett väsen i `data/prova-vasen.json`.
- Medan steget visas står figuren vid stegets markör (`mark`). Steg utan fältet visar den inte.
- Kortet säger att figuren är en tolkning och har en knapp till figurens kort, med samma anteckning och källor som i Väsen.
- **Ändras inte:** ingen ny kategori, ingen annan ändring i datamodellen, inga nya figurer och inga nya beroenden. Levande religioner får inga 3D-figurer (beslut 2026-12-30).

## Min tolkning (inte hans ord)
- Figuren visas i turen även när lagret Mytologi är avslaget (det är avslaget från start). Den hör till turen, som stegets markör.
- Medan en sådan tur pågår står turens figur bara i stegen med `figur`, också när lagret är på, så att den inte syns på två platser.
- Herakles: inledningen i Tiryns, de tolv arbetena och relieferna i Olympia. Inte sista steget, som handlar om i dag.
- Tor: hammaren (två steg), Altuna, Kvinneby, Uppsala och sista striden. Inte inledningen (ingen `mark`), korset i Gosforth (Tor nämns inte), den nya världen (Tor är död) eller sista steget om dagens tro.
