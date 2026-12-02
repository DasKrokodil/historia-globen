# Luft mellan tidsraden och platskartans ruta (#2696)

**Datum:** 2026-12-02

## Beslut
Genomför den lilla layouträttningen i #2696 enligt landskapsvyns alternativ A. I datorbredd räknas platskartans överkant från både knappraden och hela rubrikytan med årtal och tidsrad. Rubrikytans storlek bevakas också när texten radbryts.

## Varför
Tidigare bestämde bara knappraden överkanten. Tidsraden kunde därför ligga tätt över platskartans ruta. Den vanliga Platta kartan, stående mobil och den låga liggande vyn behåller sin placering. Kartans innehåll och år ändras inte.

## Berör
#2696, `js/ui/flatmap.js` och webbläsarprovet. Underlag: `docs/beslut/2026-12-02-landskapsvy-2509-alternativ-a.md`. Tidsradens formulering hör till #2695.
