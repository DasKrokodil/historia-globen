# Landskapsvapen, omgång 2: de 22 återstående svenska landskapen (#2553)

**Datum:** 2026-12-09. Fortsättning på [beslutet 2026-12-08](2026-12-08-landskapsvapen-2553.md), som skrev licensen per fil men inte kunde hämta SVG-filerna.

## Vad som hände
`upload.wikimedia.org` svarade 429 (`retry-after: 600`) för sessionens nätverk, också den här gången (se kommentaren i #2553). DasKrokodil hämtade därför filerna själv från sin egen dator med kommandot i kommentaren och laddade upp dem i commit `0ead312`. Av misstag blev det **en enda fil** `img/flags/inkommande` (alla 22 SVG-filer efter varandra, 794 kB), inte en mapp, och den hamnade direkt på `main`.

## Beslut
1. Filen delades upp i 22 SVG-filer. Varje fil lades som `img/flags/<id>-arms.svg`; den sammanslagna filen `img/flags/inkommande` togs bort i samma pull request. Ingen fil ritades om. Ändring: ett `viewBox` lades till (ur filens egen `width` och `height`) så att bilden skalas, som för Skåne och Gotland. Ingen annan ändring.
2. Vapnen läggs som `emblems` (`kind: arms`) på landskapets kort, med källpost `commons-landskapsvapen-<id>`, rad i `data/licenses.json` (genererad av `tools/license_manifests.py`) och rad i `THIRD-PARTY-NOTICES.md`, som för Gotland.
3. **CC BY-SA 2.5** godkänns enligt bildregeln (`docs/referens/bilder.md`), med kredit och licens synliga på kortet, som i beslutet 2026-12-08.
4. Härjedalen och landskapsflaggor lämnas som förut.

## Hur filerna matchades mot filsidorna (2026-12-09)
Filsidornas wikitext öppnades på nytt via `action=raw` på commons.wikimedia.org för alla 22 filer (API:et svarade fortfarande 429). På varje filsida står `cc-by-sa-2.5` och `insignia-Sweden`. Filerna i den sammanslagna filen ligger i den ordning som skalets filnamnssortering ger (`%C3%85…`, `%C3%96…`, sedan A–Ö), och varje fil kontrollerades så här:
- Filens egen metadata (`dc:title`, `dc:date`, `dc:creator`, licens `by-sa/2.5`) stämmer med filsidans titel, datum och upphovsperson för 19 av 22 filer. Dalslands fil anger 2009-09-28 i sin metadata mot 2008-01-21 på filsidan (troligen en senare version av samma fil); upphovsperson och licens stämmer. Västergötlands filsida saknar datumet i standardfältet men anger 2007-10-28 och Lokal_Profil, vilket stämmer med filen.
- Gästriklands och Jämtlands filer saknar `dc:`-metadata och matchades på position och på bilden mot blasoneringen på filsidan (röd älg med blå kulor på silver; silverälg med falk och hund på blått).
- Alla 22 teckningar renderades och jämfördes visuellt mot landskapets blasonering.
- SVG-filerna kontrollerades efter skript, `onload`, externa länkar, inbäddade bilder och `foreignObject`: inget hittades.
- **Inte gjort:** jämförelse av filens SHA-1 mot Commons (kräver API:et, som svarade 429). Det kan göras när gränsen släpper.

## Tabell
| Landskap | Upphovsperson | Datum på filsidan | Anmärkning |
|---|---|---|---|
| Ångermanland | Lokal_Profil | 2007-10-23 | |
| Blekinge | Lokal_Profil | 2008-01-06 | också länsvapen |
| Bohuslän | Lokal_Profil | 2008-01-21 | |
| Dalarna | Lokal_Profil | 2007-10-22 | också länsvapen |
| Dalsland | Lokal_Profil | 2008-01-21 | filens metadata anger 2009-09-28 |
| Gästrikland | Marmelad | 2008-01-05 | matchad på position och bild |
| Halland | Lokal_Profil | 2007-10-28 | också länsvapen |
| Hälsingland | Lokal_Profil | 2007-10-26 | |
| Jämtland | Marmelad | 2008-01-05 | matchad på position och bild |
| Lappland | Lokal_Profil | 2008-01-26 | |
| Medelpad | Lokal_Profil | 2007-10-23 | |
| Norrbotten | Lokal_Profil | 2008-01-26 | landskapsvapen sedan 1995 enligt filsidan |
| Närke | Lokal_Profil | 2007-10-29 | |
| Småland | Lokal_Profil | 2007-10-28 | |
| Södermanland | Lokal_Profil | 2008-01-27 | också länsvapen |
| Uppland | Lokal_Profil | 2008-01-26 | också Uppsala läns vapen |
| Värmland | Lokal_Profil | 2007-10-22 | också länsvapen |
| Västerbotten | Lokal_Profil | 2008-01-26 | |
| Västergötland | Lokal_Profil | 2007-10-28 | också Skaraborgs läns vapen sedan 1942 |
| Västmanland | Lokal_Profil | 2008-01-24 | också länsvapen |
| Öland | Lokal_Profil | 2007-10-29 | landskapsvapen sedan 1944 enligt filsidan |
| Östergötland | Lokal_Profil | 2008-01-27 | också länsvapen |

Blasoneringen i varje källposts `note` är kopierad ur filsidans svenska beskrivning. Med Skåne (#1619) och Gotland (2026-12-08) har nu 24 av de 25 svenska landskapen vapen på kortet; Härjedalen saknas (kommunvapen, oklara villkor).

## Osäkerhet att känna till
Samma som i beslutet 2026-12-08: märkningen `insignia-Sweden` varnar för att användningen av vapen kan vara begränsad, oberoende av upphovsrätten. Vapnen visas som information utan kommersiellt syfte. Vill DasKrokodil ha en säkrare linje tas de bort (ett emblem per landskap i `data/platser.json`, filen i `img/flags/`).

## Berör
#2553, #1160, #1619, `data/platser.json`, `data/sources.json`, `data/licenses.json`, `img/flags/*-arms.svg`, `THIRD-PARTY-NOTICES.md`.
