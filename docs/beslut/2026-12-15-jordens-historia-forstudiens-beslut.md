# Förstudien för Version 8: Jordens historia, sex beslut (#397, #1510)

**Datum:** 2026-12-15 (DasKrokodil svarade "ja" på alla frågor i förstudiens avsnitt 6 och i de nya issuernas avsnitt "Frågor till DasKrokodil"; underlag: [docs/forstudier/2026-12-15-jordens-historia-version-8.md](../forstudier/2026-12-15-jordens-historia-version-8.md); följer [2026-11-14-jordens-historia-design.md](2026-11-14-jordens-historia-design.md))

## Beslut
1. **Åtta underissues skapas** (#3773–#3780), med `beslut-krävs` och utan `redo` tills deras beroenden är klara.
2. **#1510 stängs** med egna färger, utan artikeln Kocsis & Scotese och utan PALEOMAP-sajten. Skälet: PaleoCoastlines är CC BY 4.0 på Zenodo och i Readme, deponerad av upphovspersonerna.
3. **ICS-tabellen 2026-06 används på licensen i datafilen, repot och webbsidan** (CC BY 4.0 enligt `chart.ttl`, LICENSE och webbsidan), med tabellversionen angiven, som i #1514, trots att PDF-filen bara säger "(c) ICS".
4. **CCGM tillfrågas inte om färgerna;** vi behåller egna färger.
5. **Skalan stannar vid period** i första versionen. Epoker (nivån under period) kan läggas till senare utan formatändring (`level`, `parent`); fart och steg får då en nivå till.
6. **Version 8.0 är karta och tidsskala för fanerozoikum utan fynd och utdöenden.** Utdöenden, fynd och tur kommer som 8.1–8.3.

## Svar på frågorna i issuerna (rekommendationerna antogs)
- #3773 dataformat: egen datafamilj för jordens historia; tid som spann i miljoner år före nutid med tabellversion; fynd på släktesnivå med en roterad plats per kartsteg (byggd av verktyg, inte PBDB:s koordinater); märkning (`fynd`, `rekonstruktion`, `omstritt`) som ett fält, `review` oförändrad.
- #3774 genomgång: hellre stänga av än anpassa i 8.0; Platt vy gäller; turer stängs av utom Pangea-turen (8.3); inget avstängt anpassas i 8.0.
- #3775 källor: händelser utan öppen källa utöver Wikipedia stannar som `draft`; de fem stora utdöendena först i 8.1.
- #3777 adress: tidsfältet heter `ma`; äldre länkar visar startläget; CLAUDE.md punkt 3 ändras i samma pull request som koden.
- #3778 skalpost: agenten föreslår uppspelningsfart per nivå, DasKrokodil provar i den dolda länken.
- #3779 avstängningar: grått reglage med kort förklaring, svenska först och översättningar i samma pull request.
- #3780 fynd: visas som "beräknat läge" med märkningen Rekonstruktion.
- #3776 bilder: märkta illustrationer får vara reserv när fritt foto saknas, bara fria licenser; hemmakörning vid fortsatt 429 är ok.

## Berör
#397, #51, #52, #53, #1510, #1516, #3206, #3773–#3780. Beslut 2026-11-14 och 2026-12-11 (#1515) gäller oförändrade.
