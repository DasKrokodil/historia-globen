# Politisk historia: första batchen byggs av 18 händelser (#2650, del av #461)

**Beslutat på delegerat ok:** DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18

## Beslut
Urvalet i [urval-politik.md](../utkast/issue-2649/urval-politik.md) (godkänt 2026-12-10, [beslut](2026-12-10-urval-politik-kultur-krigare-godkanda.md)) byggs som batch 1, med två avvikelser som följer av att källorna öppnades på nytt:

1. **Nya Zeeland (R4) utgår.** Kvinnlig rösträtt i Nya Zeeland 1893 finns redan på main (`kvinnlig-rostratt-nya-zeeland`); urvalsfilen skrevs innan den lades in.
2. **Korsika 1755 (R1) och Pitcairn 1838 (R2) tas inte.** Båda stöds bara av en tabellrad eller franska sekundärkällor, och den andra källan för Pitcairn (NZHistory) har NC-licens. Oceanien representeras i stället av **Tongas författning 1875**, som har en egen artikel i engelska Wikipedia. Posten är ny i förhållande till urvalsfilen och byggs ur en öppnad källa.
3. **Tolvtavellagen (L2, reserv) tas in** så att andelen före 1500 blir minst en tredjedel.

Batchen är därmed **18 händelser**: Europa 3 (Tolvtavellagen, Toscana 1786, brittiska imperiet 1834), Asien 9 (Wang Mang, Tangkoden, sjuttonartikelsförfattningen, Medinaförfattningen, Nertjinsk, Qing 1910, Ceylon 1931, Tokyoprocessen, Ur-Nammu), Afrika 3 (Kurukan Fuga, Tunisien 1846, Mauretanien 1981), Amerika 2 (Mexiko 1829, Matilde Hidalgo 1924) och Oceanien 1 (Tonga 1875). Sju av arton (39 %) ligger före 1500.

## Hur källorna skiljer sig, öppet i `note`
- **Wang Mang:** artikeln om honom anger år 17 för slaveriets avskaffande, tidslinjen 9–12 e.Kr. (där reformen slås ihop med jordreformen). Händelsen daterades till 17 med en `disagreement`-anteckning (urvalsfilen föreslog 9–12).
- **Medinaförfattningen:** forskarna är oense om året (622, efter eller före Badr 624, åtta dokument under sju år). Spannet 622–629 är en uppskattning härledd ur Serjeants "första sju åren" och står som det.
- **Kurukan Fuga:** 1235, 1236 eller 1222; platsen Kangaba eller Dakajalan. Muntlig tradition.
- **Qing 1910:** artikeln säger både 1910 ("nominellt") och 1909 ("officiellt"). Urvalsfilens årtal 1906 och dagen 31 januari 1910 kunde inte beläggas och används inte.
- **Mauretanien 1981:** uppskattningarna av antalet förslavade i dag skiljer sig mycket; inget antal anges.
- **Mexiko:** urvalsfilens "1821 och 1823" som steg finns inte i artikeln och tas inte med.
- **Brittiska imperiet:** de flesta fria 1838 (urvalsfilen) stämmer bara för hushållsarbetare; fältarbetare blev fria 1840. Texten följer artikeln.

## Varför
Politisk historia ska täcka hela världen, inte bara Europa och Nordamerika (#461). Kategori `civilisationer` och nutida politik (efter 2000) följer beslutet 2026-11-01; ingen händelse i batchen gäller pågående politik.

## Källpolicy
Alla poster är `source-checked`, med en öppnad Wikipedia-artikel per uppgift (sekundärkälla). Ingen når `two-sources`: Wikidata avvisade anropen från molnet, och tidslinjen och artikeln är båda Wikipedia och därmed inte oberoende. Koordinater är tagna ur öppnade Wikipedia-sidor eller ur befintliga poster i repot; platser som källan inte anger ligger på land- eller regionnivå (`locationPrecision`) och säger det i `note`.

## Berör
#2650, #461, #2649. Inga ändringar i arkitektur, kategorier, datamodell eller licenser.
