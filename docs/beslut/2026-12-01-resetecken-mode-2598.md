# Färdsätt på ruttens etapper (#2598)

**Datum:** 2026-12-01

## Beslut
Med DasKrokodils ja 2026-11-14 införs det valfria fältet `legs[].mode`. I första versionen är det enda tillåtna värdet `ship`, och det används bara när källor belägger färdsättet för etappen; utan fält görs inget sådant påstående.

## Varför
Fältet gör det möjligt att visa en båtsymbol endast för belagda sjöresor. Landfärdsätt och nya värden väntar på källkontroll och senare beslut. Inga rutter ändras här.

## Berör
`schemas/route.schema.json`, `docs/datamodell.md` och `tests/validate-schema-test.py`. `scripts/validate-site.py` kontrollerar redan alla rutter mot schemat.
