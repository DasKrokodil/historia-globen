# OpenHistoricalMap som gränskälla för afrikanska riken: försöket (#1200)

Datum: 2026-12-18. Rapport, inget byggs, ingen data i `data/`, ingen ny källa i `data/sources.json` eller README. Beslutet är DasKrokodils. Följer DasKrokodils "följ rekommendationerna" (2026-11-14) i #1200: ny källa bara för landsgränser (`admin_level=2`), högst fem riken, bara där vi saknar staten. Förstudien: [2026-11-12-openhistoricalmap.md](2026-11-12-openhistoricalmap.md) (#847). Villkoret "när #556 når Afrika efter 1500" är uppfyllt: #556 är stängt (2026-12-07).

## Kort svar

- **Försöket är gjort på fem riken och visar att OHM inte kan tas in som den är.** Tre av fem saknar uppgift om varifrån gränsen kommer, och för alla fem skiljer sig OHM:s årtal från Wikidatas. De två som har en källa (Waalo och Kajoor) bygger på kartbilder som är CC BY 4.0, vilket kräver namngivning även om OHM:s tagg säger CC0.
- **Rekommendation: ta inte in OHM som källa för gränser nu.** Behåll idén som en lista över riken som saknas hos oss (nedan) och lös dem med Cliopatria eller andra källor när de tas. Vill DasKrokodil ändå ha de två senegalesiska rikena med OHM-gräns: se "Om det blir ja".

## Vilka fem och varför

Jag valde riken som Cliopatria-spåret i `data/empires/` saknar (ingen post i `data/empires/index.json` eller i någon rikesfil för Waalo, Kajoor/Cayor, Mutapa, Rozvi eller Luba) och som OHM har som landsgräns (`boundary=administrative`, `admin_level=2`). Kongo, Dahomey, Rwanda, Burundi, Lunda, Kuba, Jolof och Imerina, som rekommendationen nämner, finns redan hos oss och ingår därför inte. Shilluk gav ingen träff i OHM (sökt på namn 2026-12-18).

## Mätning 2026-12-18

OHM:s Overpass (`overpass-api.openhistoricalmap.org`, databasens tidsstämpel 2026-12-18 06:53 UTC, "made available under CC0") och Wikidatas API (`wbgetentities`, egenskaperna P571 inrättad och P576 upplöst). Wikipedia/Commons: filernas licensrad via `imageinfo`.

| OHM-relation | Namn | OHM start–slut | Wikidata inrättad–upplöst | Gränsens omslutande ruta (OHM) | Källa till gränsen (`source:geometry`) |
|---|---|---|---|---|---|
| 2879269 | Waalo (Q206279) | 1549–1855 | 1287–1855 | 15,8–16,6° N, 16,5–15,5° V | bild på Wikipedia: `File:Kingdom_of_Waalo_Map.png` |
| 2879284 | Kajoor (Q1052040), del 1 av 3 | 1549–1750 (alla tre delar: 1549–1886) | 1549–1879 (hela riket) | 14,6–16,0° N, 17,6–15,7° V | bild på Wikipedia: `File:Kajoor_ca._1850.png` |
| 2914587 | Kingdom of Mutapa (Q854468) | 1450–1760 | 1430–1760 | 17,4–15,6° S, 30,5–33,7° Ö | saknas |
| 2914608 | Rozvi (Q986822) | 1681–1822 | 1660–1866 | 21,1–18,8° S, 28,1–30,6° Ö | saknas |
| 2959844 | Luba (Q1768252) | 1700–1800 | 1585–1889 | 8,7–7,5° S, 24,8–25,9° Ö | saknas |

Det som syns (Kajoors ruta gäller del 1):

1. **Årtalen stämmer inte med Wikidata på fyra av fem begynnelsedatum (alla utom Kajoors 1549) och på tre av fem slutdatum (Waalo 1855 och Mutapa 1760 är lika).** Kajoors slut räknas på OHM:s sista del (1886, Wikidata 1879). Skillnaderna är mellan 7 och 262 år. OHM:s datum kommer inte med någon källa i objektet (inga `source:start_date` eller liknande taggar), så det går inte att veta vilket som är rätt. Källorna är alltså oense och ska skrivas ut öppet, inte jämnas ut (källpolicyn punkt 4); nivån skulle inte kunna bli högre än `source-checked` med en öppnad källa vid varje datum.
2. **Kajoor är delat i tre relationer** (1549–1750, 1750–1756, 1756–1886) som alla har samma Wikidata-id. Det är OHM:s sätt att ge en gräns per tidsperiod, inte ett rike per post. Vår egen modell har en post med ett år-intervall, så de måste slås ihop eller ritas om i bygget.
3. **Gränserna är små jämfört med vad rikena brukar beskrivas som.** Lubas ruta är cirka 1,2° × 1,3° och Mutapas cirka 1,8° × 3,2°. Jag har inte öppnat någon källa om rikenas utbredning och påstår därför inte vad som är rätt; det måste kontrolleras per rike innan något läggs in.
4. **Licens.** OHM:s data är CC0, men de enda två gränserna med uppgift om ursprung är spårade från kartbilder på Wikipedia/Commons. Båda bilderna är CC BY 4.0 (skapare HetmanTheResearcher, enligt `imageinfo`). En ritad gräns som bygger på en CC BY-bild är förenlig med vår licens (CC BY 4.0), men kräver namngivning av bildens skapare. OHM:s CC0-tagg gör inte det. De tre övriga saknar uppgift om ursprung: då går det inte att kontrollera att något inte är kopierat från en bild med villkor vi inte får använda.

## Slutsats

| Fråga i rekommendationen | Svar |
|---|---|
| Ny källa för landsgränser? | Inte som det är: ursprung saknas för tre av fem, och årtalen går inte att lita på utan en egen öppnad källa per rike. |
| Räcker högst fem för ett försök? | Ja, och försöket gav svar. Fler skulle bara ge fler objekt med samma brister. |
| Är det värt arbetet jämfört med Cliopatria? | Nej som huvudspår. OHM har fler afrikanska stater 1500–1900 (förstudien), men varje gräns kräver handkontroll av datum, utbredning och ursprung. Hellre en källa som redan har datum och gräns tillsammans. |

## Om det blir ja (inte påbörjat)

Då gäller villkoren i #1200: ny rad i `data/sources.json`, README:ns licensavsnitt, beslutsfil, ingen gräns högre än `source-checked`, och därutöver det som försöket visade:

- Namnge bildens skapare (HetmanTheResearcher, CC BY 4.0) per gräns där `source:geometry` pekar på en Commons-fil, och kontrollera licensen på filen den dagen gränsen läggs in.
- Ta bara objekt med `source:geometry` och en bildlicens som är CC0, CC BY eller public domain.
- Skriv datumen från en egen öppnad källa; OHM:s datum används inte som underlag.

## Så kör du om

```bash
curl -s --data-urlencode 'data=[out:json][timeout:80];relation(2879269);out tags bb;' https://overpass-api.openhistoricalmap.org/api/interpreter
curl -s -A "historia-globen" "https://www.wikidata.org/w/api.php?action=wbgetentities&ids=Q206279&props=claims&format=json"
```
