# Rymdobjekten i rörelse blir standard, går långsammare och går att stänga av (#4670)

**Datum:** 2026-12-24
**Status:** beslutat av DasKrokodil efter prov på dev. Ersätter i [2026-12-23](2026-12-23-provlage-rymden-60.md) att rörelsen är ett provläge, och farten i dess punkt 2. Övrigt gäller.

## Beslut
DasKrokodil, 2026-12-24: "De flyter på bra och de är intressanta och går att trycka på. De rör sig ganska fort. De ska dyka upp på globen allt eftersom de skjuts upp, men det måste gå att stänga av dem ifall det stör."

1. **På som standard**, utan `?prova=`. Ett objekt syns från uppsändningsåret till slutåret, som förut. Gäller även i produktion från nästa release.
2. **Tre gånger långsammare:** en minut i omloppstid är 1,05 sekunder på skärmen (förut 0,35). ISS går ett varv på cirka 98 sekunder (förut 33). Farten objekten emellan följer fortfarande omloppstiden i datan.
3. **Valet "Rymdobjekt i rörelse" i Lager**, på som standard och synligt utan Anpassa själv. Det sparas i webbläsaren (`hg-rymdobjekt`), som Lugn rörelse, och är varken en del av länken eller av de förinställda vyerna. Annars skulle gamla delade länkar (`l=…`) dölja objekten, och ett vyval slå på dem igen för den som stängt av dem. Följden är att även vyn Bara kartan visar dem tills valet är avbockat.
4. **Visas inte** i turer, lektioner, på duken, i fokus, jämförelse, tidsintervall, regionvyn, jordens historia och Platt karta.
5. **Stanna banorna** står i en rad under årtalet tillsammans med "Schematiska banor, inte verkliga positioner eller höjder". Lugn rörelse och `prefers-reduced-motion` håller allt stilla.
6. Händelsernas markörer ligger överst: skyltarna ritas under dem och tar inte deras tryck. När bara banorna rör sig ritas cirka 30 bilder i sekunden.
7. **Raketen vid uppskjutningen (#454) är också standard** (DasKrokodil gillade den, tillägg i #4670). Valet i Lager döljer raketen; ringen och knappen Spela ögonblick hör till lagret Ögonblick och finns kvar.
8. **Gagarin (1961) blir en sjunde uppskjutning** (DasKrokodil sa ja, tillägg i #4670). Händelsens plats är landningen, så ögonblicket har det nya valfria fältet `from: sputnik` och spelas vid Sputniks plats, Bajkonur. Båda händelserna säger att starten skedde i Bajkonur; inga nya fakta eller koordinater.

## Berör
`js/rymden.js`, `js/uppskjutning.js`, `js/layers/moments.js`, `data/moments.json`, `schemas/moments.schema.json`, `scripts/validate-site.py`, `js/main.js`, `js/model.js` (`loadOrbitObjects`), `css/style.css`, `data/ui/*.json`, `tests/webblasare.mjs`.
