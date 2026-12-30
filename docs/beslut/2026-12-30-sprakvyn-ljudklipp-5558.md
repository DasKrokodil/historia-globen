# Språkvyn: korta ljudklipp i språkens kort (#5558)

**Datum:** 2026-12-30

**DasKrokodil 2026-12-30, ordagrant (#5331):** "Om det hade varit möjligt hade det varit roligt om man kunde hittat korta ljudklipp som exempel på varje språk där som man kunde lyssna på." Till rekommendationen i [#5558](https://github.com/DasKrokodil/historia-globen/issues/5558) svarade han: "Ja starta dessa".

## Beslut (rekommendationen följd)

1. Ett språks kort i språkvyn visar ljudklipp med webbläsarens egen spelare, talare och licens. Inget ljud före ett tryck.
2. Klippen ligger i `data/resa-ljud.json`, i en egen lista `sprakvyn`, och filerna i `audio/resa/`. Samma fält som spelets klipp, plus `sprak` (id i `data/sprak.json`). Spelet i Tidsresenären läser bara `klipp` och påverkas inte.
3. Hämtningen görs av `tools/ljud_sprak.py` i Actionen "Hämta språkljud", ur `data/utkast/ljud/sprak-vyn.json`: högst två klipp per språk. Lingua Libre först (fraser före ensamma ord), annars ett utdrag (bara ljudet, högst 15 sekunder) ur en Wikitongues-video på Commons. Bara PD, CC0, CC BY och CC BY-SA.
4. Ett Wikitongues-utdrag har ingen text, eftersom ingen källa säger vad som sägs. Det märks "Utdrag ur en inspelning". Det är ett avsteg från textkravet för händelsernas klipp ([2026-12-19](2026-12-19-ljudklipp-falt-och-spelare-2627.md), punkt 1).
5. Teckenspråk får inget ljud. Språk som inte talas längre får bara klipp märkta som rekonstruktion; sådana hämtas inte av skriptet.

## Min tolkning (byggsessionens, inte hans ord)

- Fältet `sprak` och listan `sprakvyn` räknar jag inte som en ny datamodell: det är samma klipp som i spelet, med en hänvisning till språket. Att listan ligger i samma fil beror på att Actionen bara lämnar in `audio/resa/` och `data/resa-ljud.json`.
- Punkt 4 är mitt val för att språk utan Lingua Libre-klipp ska kunna höras alls. Vill DasKrokodil ha krav på text tas de klippen bort.

## Berör

`js/sprakhistoria.js`, `tools/ljud_sprak.py`, `data/resa-ljud.json`, `scripts/validate-site.py`, `scripts/build-site.sh`.
