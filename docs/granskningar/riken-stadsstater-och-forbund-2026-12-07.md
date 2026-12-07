# Stadsstater och förbund i Cliopatria v0.2.1 (#2971, steg 1)

Datum: 2026-12-07. Underlag: Cliopatria v0.2.1 (CC BY 4.0, doi:10.5281/zenodo.23128623), filen `cliopatria_polities_only_v021.geojson`, öppnad och mätt här. Beslut: [2026-12-05, punkt 7](../beslut/2026-12-05-riken-beslut-efter-tackningsomgangarna.md) sköt upp stadsstater och förbund; DasKrokodil sa ja 2026-12-07 ("Gör som rekommenderat"), så steg 1 (den här rapporten) och steg 2 (bygget) görs i samma pull request. Beslutet: [2026-12-07-stadsstater-och-forbund-2971.md](../beslut/2026-12-07-stadsstater-och-forbund-2971.md).

## Hur mätningen gjordes

- Posterna ligger i Cliopatria som egna polygoner per period. Cliopatria saknar eget id; posten identifieras med Name, FromYear, ToYear och Wikidata-id.
- Överlappet är mätt mot de befintliga gruppernas färdiga ytor i `data/empires/` (de ytor som ritas på kartan, alltså förenklade), år för år och med den ettårsförskjutning som verktyget gör för år före vår tideräkning (Cliopatria −600 är 601 f.Kr. i astronomisk räkning −599 i datan, och visas som 600 f.Kr.). Yta i km² är räknad med lokal breddgradskorrigering.
- Rå mot rå: de byggda ytorna klipps mot Cliopatrias egna poster (`minus`), och i Cliopatrias eget underlag överlappar Achaean League och Antigonid Macedonia inte alls (0 km²). Överlappet på kartan kommer av att den befintliga gruppen Antigoniderna är förenklad med toleransen 0,2 grader, vilket flyttar dess gräns några kilometer.

## Inventeringen (alla förbund och stadsstater som saknades i indexet)

| Cliopatria-post (Name) | Delar | År (Cliopatria) | Yta km² (Cliopatria) | Wikidata (typ enligt posten) | Wikipedia-länk i posten | Överlapp mot befintliga grupper (andel av ytan) | Beslut |
|---|---|---|---|---|---|---|---|
| Aetolian League | 13 | 284–189 f.Kr. | 7 460–11 781 | Q245273 (koinon) | Aetolian League | Antigoniderna upp till 12 % (277–273 f.Kr.), Grekiska stadsstater upp till 10 % (202–189 f.Kr.) | **Bygg**, klippt mot Antigonid Macedonia och Greek City-States |
| Achaean League | 12 | 279–145 f.Kr. | 2 579–11 819 | Q244796 (koinon) | Achaean League | Antigoniderna 8–35 % (279–231 f.Kr.), därefter högst 1 % | **Bygg**, klippt mot Antigonid Macedonia och Greek City-States |
| Janapada of Malla | 2 | 600–451 f.Kr. | 5 486 | Q1376303 (historiskt land, mahajanapada) | Malla (tribe) | inget | **Bygg** |
| Janapada of Vajji | 2 | 600–481 f.Kr. | 5 163 | Q605199 (historiskt land, mahajanapada) | Vajjika League | inget | **Bygg** |
| Peloponnesian League | 6 | 550–338 f.Kr. | 8 991–22 523 | Q208742 (koinon) | Peloponnesian League | Grekiska stadsstater upp till 17 % (350–338 f.Kr.) | **Bygg**, klippt mot Greek City-States |
| Second Athenian League | 2 | 366–338 f.Kr. | 11 560–35 039 | Q2338980 (koinon) | Second Athenian League | Odrysiska riket upp till 6 % (366–351 f.Kr.) | **Bygg**, klippt mot Greek City-States |
| Italian City-States | 1 | 91–88 f.Kr. | 36 109 | Q4115680 (begreppet, ingen typ) | Italian city-states | Romarriket 12 % (4 500 km²) | **Bygg inte**, se nedan |
| Sikh Confederacy | 7 | 1762–1806 | 3 082–63 122 | Q2578028 | Misl | Afghanistan 4–8 % | Bygg inte här: en stat/förbund av misler, ingen stadsstat. Förslag: vanlig grupp i en egen omgång |
| Federal League | 2 | 1814–1819 | 288 874–604 813 | Q2625228 | Federal League (1815-1820) | Portugisiska imperiet 1 %, Paraguay 0,2 % | Bygg inte här: en stat (Artigas Förbundsliga), ingen stadsstat. Förslag: vanlig grupp |

Posterna som redan finns som egna grupper och därför inte tas igen: Greek City-States (`grekiska-stadsstater`), Pyu City-States, Mayan City-States (`mayakulturen`), Sumerian City-States (`sumer`), Later Mayan City-States (ingår i `mayakulturen`), Swiss Confederation (`schweiz`, 1648–2024, men Cliopatria har det från 1294; det är en stat, inte en stadsstat). Kosala, Surasena, Panchala, Avanti och Matsya (övriga mahajanapadas) finns som vanliga grupper; Malla och Vajji överlappar dem inte.

### Italian City-States: byggs inte

Posten ligger vid 13,0–18,4° Ö och 39,9–43,6° N, alltså i mellersta och södra Italien öster om Rom, och gäller 91–88 f.Kr. Det motsvarar tiden för bundsförvantskriget (91–87 f.Kr.), då Roms italiska bundsförvanter gjorde uppror och, enligt Wikipedia (Social War, öppnad), inrättade en ny huvudstad i Corfinium med ett senat på femhundra män och egna konsuler och pretorer. Men posten är märkt "Italian city-states", och både Cliopatrias Wikipedia-länk och Wikidata Q4115680 pekar på begreppet "Italian city-states" som i Wikipedia (öppnad) beskriver politiska enheter i medeltidens Italien, från antiken till 1800-talet i bredare mening. Att polygonen är just upprorsstaten kan alltså inte läsas ur posten; det är min slutsats av läge och årtal, och en sådan slutsats lägger jag inte i data som visas (källpolicyn). Posten byggs därför inte. Om DasKrokodil vill ha upprorsstaten ("Italia", bundsförvantskriget) är det en egen fråga med egen källa, och Cliopatria-polygonen bör i så fall bekräftas mot en källa som säger vilket område som avses. Saken är värd en rapport till Seshat om etiketten (ingen sådan har skickats).

## Överlapp och hur det hanteras

1. I Cliopatria-underlaget klipps de byggda förbunden mot Antigonid Macedonia och Greek City-States (`minus`). Det ändrade ytorna 0 till några km², eftersom Cliopatria redan ritar dem utan överlapp.
2. På kartan blir det ändå synligt överlapp där den befintliga gruppens förenklade gräns (0,2 grader) går in över det lilla förbundet. Det är störst för Achaean League 279–231 f.Kr. (8–35 procent inom Antigoniderna). Det står öppet i faktarutan (Om kartan) för varje grupp. Jag har inte ändrat Antigonidernas gräns; det vore en omläggning av en befintlig grupp och en annan fråga.
3. De små förbunden fick den finare förenklingen (0,05 grader, två decimaler) som övriga små ytor, så att ytan på kartan avviker högst 2 procent från Cliopatrias.

## Källor och granskningsnivå

Alla grupperna har `source-checked`. Öppnade källor: Cliopatria v0.2.1; Wikidata Q245273, Q244796, Q1376303, Q605199, Q208742, Q2338980 (EntityData-JSON, typer och årtal); engelska Wikipedia (rå wikitext): Aetolian League, Achaean League, Vajjika League, Mahajanapadas (avsnittet Malla), Peloponnesian League, Second Athenian League, Social War (91–87 BC), Italian city-states. Ingen andra oberoende källa har öppnats, så ingen post är `two-sources`. Wikidata importerar delvis från Wikipedia och räknas inte som oberoende.

Källorna är oense om tiden (står i varje faktaruta): Aetolian League (Cliopatria 284–189, Wikipedia 300-talet–100-talet f.Kr., Wikidata start cirka 400 f.Kr.), Achaean League (279–145 mot 280–146), Malla (451 mot cirka 300 f.Kr.), Vajji (481 mot cirka 468 och Wikidata 400 f.Kr.), Peloponnesian League (338 mot 366 f.Kr.) och Second Athenian League (366–338 mot 378–355 f.Kr.).

## Vad som inte kunde kontrolleras

- Ingen forskningsartikel eller bok (Seshat-underlaget bakom Cliopatria är inte öppnat per post); gränserna är Cliopatrias modellerade utbredning.
- Wikipedias avsnitt om Malla och Vajji bygger på buddhistiska och jainistiska texter; Wikipedia markerar att Mallas införlivande med Magadha saknar källa. Det står i faktarutan.
- Hur väl Cliopatrias polygoner för Malla och Vajji stämmer geografiskt mot kända orter har inte kunnat prövas mot en öppnad källa med koordinater.
