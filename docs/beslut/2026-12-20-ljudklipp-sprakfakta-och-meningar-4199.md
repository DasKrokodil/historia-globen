# Ljudklipp: hela meningar och en kort faktaruta om språket (#4199, del av #2628)

**Datum:** 2026-12-20

Beslutat på delegerat ok: DasKrokodil 2026-12-20 ([#4199](https://github.com/DasKrokodil/historia-globen/issues/4199), "Gör som rekommenderat"). Rekommendationen följdes. Utgångspunkten var DasKrokodils utvärdering av pilotklippen: klippet fungerar, ett ord är för kort och en hel mening vore bättre, en kort fakta om språket är önskvärd och en anonym uppläsare är ok.

## Beslut

1. **Nytt valfritt fält `about` på ett ljudklipp:** `{ text, sources }`. `text` är en eller två meningar om språket per språk (`sv` först); `sources` är minst ett id i `data/sources.json`, och varje id ska också stå i händelsens `sources`. Texten visas under spelaren som "Om språket:" följt av källänkar. Siffror i texten följer källan och visar osäkerhet öppet (till exempel "siffrorna varierar mellan källor"). Fältet valideras av `schemas/event.schema.json` och `audio_problems` i `scripts/validate-site.py`.
2. **Hela meningar före ensamma ord:** nya klipp ska helst vara en kort hel mening, högst cirka 15 sekunder, med en betydelse som en öppnad källa anger. Finns ingen mening med källbelagd översättning för ett språk (rätoromanska: bara långa fabler utan översättning) blir det kvar ett ordklipp, och det sägs öppet i issuet.
3. **Anonym talare tillåten:** om filsidan inte nämner någon talare och licensen är tillåten (punkt 4 i [beslutet 2026-12-19](2026-12-19-ljudklipp-falt-och-spelare-2627.md)) får `speaker` vara en anonym uppläsare. Licensen och filsidan visas som förut.
4. **Språklabbet (#4200)** väntar tills piloten med meningar och faktarutor har utvärderats. Ingen ny datafil och inget nytt gränssnitt byggs före ett eget beslut.
5. **Hämtning** sker som förut hemifrån eller med GitHub-åtgärden "Hämta allt kvar" (beslut 2026-12-09); ljudfilerna läses in med `tools/ljud_in.py`, som nu också kan lägga till extra källposter för `about`.

## Varför
Det följer utvärderingen och ändrar ingen arkitektur: fältet ligger i det befintliga `audio`-objektet, samma spelare och samma licensregler. Källpolicyn gäller faktarutan lika strikt som händelser.

## Berör
[#4199](https://github.com/DasKrokodil/historia-globen/issues/4199), [#4200](https://github.com/DasKrokodil/historia-globen/issues/4200), [#2628](https://github.com/DasKrokodil/historia-globen/issues/2628), `schemas/event.schema.json`, `scripts/validate-site.py`, `js/ui/panel.js`, `tools/ljud_in.py`, `docs/datamodell.md`, `data/ui/`.
