# Landskapsvapen på de svenska landskapens kort (#2553, första omgången)

**Datum:** 2026-12-08 (DasKrokodil sa ja till rekommendationen 2026-11-30: en liten omgång först, licens per fil, bara det som finns)

**Bekräftat av DasKrokodil 2026-12-08 (i chatten, ja på båda frågorna):** (1) CC BY-SA 2.5 godkänns för landskapsvapnen, som för Skåne; (2) märkningen `insignia-Sweden` bedöms som för Skåne (information om platsen, inget kommersiellt syfte), och avsnittet Osäkerhet nedan gäller som underlag.

## Beslut
1. Första omgången är de svenska landskapen. Finland, Danmark och Norge har inga landskaps- eller regionkort i dag (bara landskortet), så inget saknas där; egna platskort för dem är ett eget issue.
2. Vapnen läggs som `emblems` (`kind: arms`) på landskapets kort, på samma sätt som Skåne ([beslut 2026-11-14](2026-11-14-emblem-skane-sverige-danmark-1619.md)): filen i `img/flags/<id>-arms.svg`, filsidan som källa i `data/sources.json` (`commons-landskapsvapen-<id>`), kredit och licens i "Om kartan och källor", rad i `THIRD-PARTY-NOTICES.md`.
3. **CC BY-SA godkänns** (bildregeln i `docs/referens/bilder.md` och `tools/licens_commons.py`), med kredit och licens synliga på kortet. Issuet nämner bara public domain, CC0 och CC BY; de 24 filsidor som lästs har alla CC BY-SA 2.5.
4. **Ingen landskapsflagga visas.** Ingen öppnad källa har kontrollerats för vilka landskap som har en officiell flagga; Skånes vapenflagga är godkänd sedan 2026-11-14 men filen har inte kunnat hämtas (se nedan). Inget hittas på.
5. Vapnet gäller som dagens symbol för landskapet och visas på kortet oberoende av tidslinjens år; kortet är redan märkt "Dagens gräns, kust och ortnamn".

## Licenskontroll (alla 24 filsidor lästa 2026-12-08)
Filsidornas wikitext öppnades via `action=raw` på commons.wikimedia.org (API:et svarar 429). Alla 24 är **CC BY-SA 2.5** och märkta `insignia-Sweden`. Blasonering står på filsidan och är kopierad till källpostens `note` för de filer som läggs in.

| Landskap | Fil på Commons | Upphovsperson | Datum på filsidan | Status |
|---|---|---|---|---|
| Gotland | Gotland vapen.svg | Marmelad och Leonid 2 | 2007-10-07 | **Inlagd** (`gotland-arms.svg`) |
| Blekinge | Blekinge vapen.svg | Lokal_Profil | 2008-01-06 | Licens kontrollerad, filen ej hämtad |
| Bohuslän | Bohuslän vapen.svg | Lokal_Profil | 2008-01-21 | Licens kontrollerad, filen ej hämtad |
| Dalarna | Dalarna vapen.svg | Lokal_Profil | 2007-10-22 | Licens kontrollerad, filen ej hämtad |
| Dalsland | Dalsland vapen.svg | Lokal_Profil | 2008-01-21 | Licens kontrollerad, filen ej hämtad |
| Gästrikland | Gästrikland vapen.svg | Marmelad | 2008-01-05 | Licens kontrollerad, filen ej hämtad |
| Halland | Halland vapen.svg | Lokal_Profil | 2007-10-28 | Licens kontrollerad, filen ej hämtad |
| Hälsingland | Hälsingland vapen.svg | Lokal_Profil | 2007-10-26 | Licens kontrollerad, filen ej hämtad |
| Jämtland | Jämtland vapen.svg | Marmelad | 2008-01-05 | Licens kontrollerad, filen ej hämtad |
| Lappland | Lappland vapen.svg | Lokal_Profil | 2008-01-26 | Licens kontrollerad, filen ej hämtad |
| Medelpad | Medelpad vapen.svg | Lokal_Profil | 2007-10-23 | Licens kontrollerad, filen ej hämtad |
| Norrbotten | Norrbotten vapen.svg | Lokal_Profil | 2008-01-26 | Licens kontrollerad, filen ej hämtad |
| Närke | Närke vapen.svg | Lokal_Profil | 2007-10-29 | Licens kontrollerad, filen ej hämtad |
| Småland | Småland vapen.svg | Lokal_Profil | 2007-10-28 | Licens kontrollerad, filen ej hämtad |
| Södermanland | Södermanland vapen.svg | Lokal_Profil | 2008-01-27 | Licens kontrollerad, filen ej hämtad |
| Uppland | Uppland vapen.svg | Lokal_Profil | 2008-01-26 | Licens kontrollerad, filen ej hämtad |
| Värmland | Värmland vapen.svg | Lokal_Profil | 2007-10-22 | Licens kontrollerad, filen ej hämtad |
| Västerbotten | Västerbotten vapen.svg | Lokal_Profil | 2008-01-26 | Licens kontrollerad, filen ej hämtad |
| Västergötland | Västergötland vapen.svg | Lokal_Profil | 2007-10-28 | Licens kontrollerad, filen ej hämtad |
| Västmanland | Västmanland vapen.svg | Lokal_Profil | 2008-01-24 | Licens kontrollerad, filen ej hämtad |
| Ångermanland | Ångermanland vapen.svg | Lokal_Profil | 2007-10-23 | Licens kontrollerad, filen ej hämtad |
| Öland | Öland vapen.svg | Lokal_Profil | 2007-10-29 | Licens kontrollerad, filen ej hämtad |
| Östergötland | Östergötland vapen.svg | Lokal_Profil | 2008-01-27 | Licens kontrollerad, filen ej hämtad |
| Skåne | Skåne vapen.svg | Lokal_Profil | 2007-01-14 | Redan inlagd (#1619) |
| Härjedalen | Härjedalen vapen.svg | Lokal_Profil | 2007-10-21 | **Utelämnad** (se nedan) |

Gotlands, Gästriklands och Jämtlands filer är gjorda av andra upphovspersoner än Lokal_Profil. Ändring i den inlagda filen: `viewBox` tillagd så att bilden skalas, som för Skåne.

## Det som utelämnades och varför
- **Härjedalen.** Filsidan beskriver filen som *kommunvapen* ("Även Härjedalen landskapsvapen"). Kommunvapen är skyddade och registreras som varumärken; svenska Wikipedia ([Landskapsvapen](https://sv.wikipedia.org/wiki/Landskapsvapen), öppnad 2026-12-08) säger att avbildning av statliga vapen skyddas genom publicering av Patent- och registreringsverket. Villkoren är oklara, och vapnet visas inte, på samma grund som riksvapnen i beslutet 2026-11-14. Frågan kan ställas i ett eget issue.
- **De 22 återstående filerna är inte inlagda.** Licensen är kontrollerad, men själva SVG-filerna gick inte att hämta: `upload.wikimedia.org` svarade 429 med `retry-after: 600` på alla försök under mer än en halvtimme 2026-12-08, också med rätt User-Agent, med paus emellan och via `Special:FilePath`. Samma gräns som 2026-11-14. Ingen fil ritas om eller gissas. Nästa steg: hämta filerna (`https://commons.wikimedia.org/wiki/Special:FilePath/<fil>`), lägg dem som `img/flags/<id>-arms.svg` (lägg `viewBox` till om den saknas, och skriv det i `THIRD-PARTY-NOTICES.md`), och lägg `emblems`, källpost och licensrad som för Gotland. Bildtexter: "<Landskap>s landskapsvapen", "Provincial coat of arms of …", "Provinzwappen von …", "Escudo provincial de …", "Armoiries provinciales de …".
- **Länsvapen.** Tio av filerna är enligt filsidan också länsvapen (Blekinge, Dalarna, Gotland, Halland, Södermanland, Uppland, Värmland, Västmanland, Östergötland och Västergötland, där vapnet sedan 1942 också är Skaraborgs läns). Skölden är densamma som landskapets; kortet visar den som landskapsvapen, och det står i källpostens `note`.

## Osäkerhet att känna till
Märkningen `insignia-Sweden` varnar generellt för att användningen av vapen kan vara begränsad, oberoende av upphovsrätten. Svenska Wikipedia säger att användning och registrering av statliga vapen såsom landskapsvapen styrs av Patent- och registreringsverket, men säger inte att information om en plats kräver tillstånd. Skåne-beslutet bedömde landskapsvapen som information utan kommersiellt syfte, och det görs här också. Vill DasKrokodil ha en säkrare linje kan Riksarkivet eller länsstyrelserna tillfrågas; då tas vapnen bort (ett emblem per landskap i `data/platser.json`, filen i `img/flags/`).

## Berör
#2553, #1160, #1619, `data/platser.json`, `data/sources.json`, `data/licenses.json`, `img/flags/gotland-arms.svg`, `THIRD-PARTY-NOTICES.md`.
