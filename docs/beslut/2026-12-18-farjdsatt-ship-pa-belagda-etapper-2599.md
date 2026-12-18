# Färdsätt `ship` på belagda etapper (#2599)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.**

## Beslut
Fältet `legs[].mode: "ship"` (beslut 2026-12-01, #2598) sätts på de etapper där källtabellen i #2599 belägger sjöfärd: **86 av 89 etapper** i Columbus fyra resor, Magellan–Elcano och Cooks tre resor. Källan per etapp är en öppnad, fritt licensierad utgåva (Project Gutenberg, public domain) och står i etappens `sources` och i ruttens `sources`.

**Inget `mode` sätts** på de tre etapper som tabellen markerar "Delvis": Columbus andra resa, etapp 7 och 8, och Columbus fjärde resa, etapp 5. Där är sjöfärd belagd för en del av sträckan men inte för hela etappen; de ritas därför med den neutrala pricken (#2600). Övriga reservationer i tabellen (exakta ankarplatser, nutida öidentifieringar) gäller platsnamn, inte färdsättet.

## Hur källorna kontrollerades
Tabellen i #2599 öppnades 2026-12-01 mot utgåvorna. Vid införandet 2026-12-18 öppnades åtta av de angivna radintervallen på nytt (Major r. 1861–1864 och 2111–2117, Bourne via Pigafetta r. 169–180 och 284–296, Wharton r. 18665–18690, Cook r. 13494–13505, 11775–11790 och 4134–4143) och stämde med tabellen. Källpolicyn: högst `source-checked`; ruttens `review` ändras inte.

## Ändrat
`data/routes/columbus.json`, `magellan.json` och `cook.json` (fältet `mode` och de källa-id som saknades). Ingen annan resedata (årtal, vägar, platser) ändras.

## Berör inte
Ibn Battuta och landvägar (kamel, vandrare) ingår inte; de väntar på källkontroll per etapp.
