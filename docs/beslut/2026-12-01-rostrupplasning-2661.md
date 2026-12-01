# Röstuppläsning av faktarutor (#2661)

**Datum:** 2026-12-01

## Beslut
DasKrokodil godkände prototypen i #2661 den 2026-12-01. En knapp i händelserutan läser upp rubrik, tid, plats och sammanfattning med webbläsarens inbyggda talsyntes; ingen uppläsning startar automatiskt, knappen visas bara när en röst för sidans språk finns, talfel meddelas i en statusrad och uppläsningen avbryts när faktarutan stängs.

## Varför
Uppläsning kan hjälpa yngre och lässvaga besökare. Röstutbud och uttalskvalitet beror på webbläsare och enhet. Ingår inte: extern taltjänst, ändringar i händelsedata eller garanti för stöd och kvalitet på varje enhet.

## Berör
`js/ui/panel.js`, `css/style.css`, alla fem `data/ui/`-språkfiler, `tests/webblasare.mjs` och `docs/arkitektur.md`. Röststödet provas för svenska, engelska, tyska, spanska och franska på dator- och mobilbredd; testresultat och begränsningar redovisas i pull requesten.
