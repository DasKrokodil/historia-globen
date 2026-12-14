# Pilotdata för stater utan känd gräns: fem afrikanska stater (2026-12-07, #2931)

Steg 3 av [#2918](https://github.com/DasKrokodil/historia-globen/issues/2918), enligt beslutet [2026-12-05-afrika-amerika-fore-1500.md](2026-12-05-afrika-amerika-fore-1500.md) och formatet i [2026-12-05-capitalpoint-2930.md](2026-12-05-capitalpoint-2930.md). Formatet (`capitalPoint`) är oförändrat.

## Beslut (Claude Code, på DasKrokodils uppdrag)

Fem stater läggs in som grupper utan gränsfil i `data/empires/index.json`, alla med `review: source-checked` (årtal och huvudstad ur Wikidata, CC0, jämförda med engelska och svenska Wikipedia):

| Stat | Wikidata | Huvudstad (P36) | Årtal i kartan |
|---|---|---|---|
| Sultanatet Kilwa | Q3107156 | Kilwa Kisiwani (Q1741475) | 957–1513 |
| Kungariket Benin | Q171203 | Benin City (Q320704) | 1170–1897 |
| Jolof | Q760893 | Linguère (Q3233968) | 1350–1549 |
| Dahomey | Q468814 | Abomey (Q189685) | cirka 1600–1894 |
| Kungariket Kaffa | Q1462877 | Anderaccha (Q2846091) | cirka 1390–1897 |

Mapungubwe och Zimbabwe tas inte med (DasKrokodil 2026-12-05: saknar huvudstad i Wikidata).

## Urval av de två extra staterna

Krav: huvudstad (P36) med koordinat, start- och slutår i Wikidata, inte redan i `index.json` och inte i Cliopatria v0.2.1 (söder om Sahara har Cliopatria bara Kush, Nubiens riken, Aksum, Ghana, Takrur, Sosso, Mali, Kanem-Bornu, Songhai, Kongo, Etiopien, Ifat och Adal; källplanen 2026-12-05). Jag öppnade 33 Wikidata-poster (kandidaterna och deras huvudstäder). De som föll bort:

- Saknar P36: Mutapa, Rozvi, Lunda, Luba, Loango, Kakongo, Nri, Ife, Harar, Ndongo (huvudstaden saknar koordinat).
- Sultanatet Mogadishu och Ajuran: Wikidatas årtal har århundradeprecision (901–1600) och Wikidata och sajten räknar århundraden olika (Wikidatas 1600 är 1500-talet, sajtens `formatCentury(1600)` är 1600-talet); det kräver ett eget beslut om hur precision 7 ska läsas innan de kan läggas in.
- Buganda (Kampala, nutida huvudstad), Kano (två huvudstäder med årsspann), Aussa (1734, efter perioden), Bamum (inget slutår): tas inte i piloten.

Kvar blev Dahomey (Abomey) och Kaffa (Anderaccha). Dahomey är från 1600, alltså efter 1500; det följer ändå uppdraget (högst två afrikanska stater med belagd huvudstad), och Benin och Jolof löper också förbi 1500.

## Namn

- Jolof: inget svenskt namn i Wikidata eller på svenska Wikipedia; "Jolof" följer ordlistan (raden "Termer i rutorna Om kartan"). Det svenska "Jolofriket" i källplanen är inte belagt och används inte.
- Kungariket Kaffa: svenskan är **vår översättning** av den engelska etiketten (testet för svenska rikesnamn tillåter inte en engelsk text i `name.sv`); det står öppet i statens `note`.
- Benin och Dahomey har svenska Wikipedia-artiklar med samma namn och finns i ordlistan.

## Där källorna skiljer sig (öppet i `note`)

- Benin: början 1170 (Wikidata), 1180 (Wikidatas engelska beskrivning och engelska Wikipedia), 1440 (svenska Wikipedia och Wikidatas svenska beskrivning). Kartan följer Wikidata.
- Jolof: huvudstaden är Linguère i Wikidata men Ouarkhokh i engelska Wikipedias faktaruta, som också säger att huvudstaden flyttades (Njiayeen Sabur, Thieung); starten cirka 1360 i faktarutan. Kartan följer Wikidata.
- Dahomey: slutet 15 januari 1894 (Wikidata), 1904 (beskrivningarna, franskt protektorat 1894–1904), 12 februari 1900 (svenska Wikipedia). Starten cirka 1600, decenniets precision i Wikidata.
- Kaffa: Wikidata har bara Anderaccha (två koordinater, cirka 1,8 km isär, den första används); engelska Wikipedia har Bonga som första huvudstad. Starten cirka 1390.
- Kilwa: Wikidatas egen punkt för sultanatet ligger cirka 2,7 km från huvudstadens; kartan använder huvudstadens.

## Vad som ändrats

`data/empires/index.json` (fem grupper med `capitalPoint` och `facts`, fem språk), `data/sources.json` (16 källor), `tools/riken.py` (fem rader i `GROUPS`, så att en ombyggnad behåller posterna), `docs/ordlista-oversattning.md`, och de genererade filerna (`tools/dela_data.py`, `tools/oversattning.py`, `tools/license_manifests.py`). Ingen kod, inget schema och inga gränssnittstexter ändras.

## Inte gjort

Inga krig, turer, fun facts eller händelser kopplas till staterna. Ingen stat har högre nivå än `source-checked`: Wikidata och Wikipedia räknas inte som två oberoende källor. Fler stater kräver ett nytt ok efter utvärderingen (uppföljningsissue "Fler stater som punkt på huvudstaden, omgång 2").
