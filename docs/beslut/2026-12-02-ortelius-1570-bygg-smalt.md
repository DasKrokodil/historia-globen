# Ortelius världskarta 1570: bygg smalt

**Datum:** 2026-12-02 (DasKrokodil i chatten med dirigenten, efter förstudien och expertgranskningen i #249)

**Underlag:**
- förstudien: [2026-12-02-forstudie-ortelius-1570.md](../granskningar/2026-12-02-forstudie-ortelius-1570.md), med avsnittet "Beslut som behövs från DasKrokodil";
- granskningen av geografen och historikern, sammanfattad i rapportens avsnitt 11;
- [beslutet 2026-12-02 om version 9](2026-12-02-version-9-efter-kallsokningen.md), punkt 3.

## Beslut

1. **Inramningstexten blir historikerns:** "Den visar dåtidens kunskap, inte dagens. Därför ligger vissa kuster fel." Den ersätter issuets "inte en felaktig karta". Texterna på fem språk följer rapportens avsnitt 9.
2. **Tillägget i bildlagret blir ett eget issue:** reglage för genomskinlighet, fast tidsskiva "kartans år 1570" som inte följer tidsreglaget, kreditrad och mobilbild (2048×1024). Issuet är [#2694](https://github.com/DasKrokodil/historia-globen/issues/2694).
3. **Den härledda, georefererade bilden får licensen CC BY 4.0**, som övriga `data/` (beslut 10). Originalet är public domain.
4. **Bygg smalt** enligt rapportens rekommendation: ett lager, bara Ortelius 1570, med den täta inpassningen och den breda kantmasken. Före bygget hämtas originalfilen igen och sha1 kontrolleras, när Commons tillåter det.

## Varför

Förstudien visade att licensen är klar och att inpassningen håller inne på kartan, medan felet vid ovalens kant och nära polerna är större och därför maskas bort. Experterna rekommenderade att bygga smalt: geografen efter rättningen av kanterna, historikern efter rättningen av texterna. Inramningen "inte en felaktig karta" krockade med rapportens eget mätta Orteliusfel.

## Berör

- issue #249
- issue [#2694](https://github.com/DasKrokodil/historia-globen/issues/2694) (tillägget i bildlagret)
- [docs/granskningar/2026-12-02-forstudie-ortelius-1570.md](../granskningar/2026-12-02-forstudie-ortelius-1570.md)
- `js/layers/images.js`
- `schemas/bildlager.schema.json`
- `data/bildlager.json`
- `data/sources.json`
- `data/ui/`
