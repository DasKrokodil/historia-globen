# 08. Urvalsriktlinje: vad är värt en plats på globen? (utkast)

**Status:** genomgången inför v6.7.0 2026-12-06 (bara avsnittet "Att kontrollera" nederst har nya siffror och beslut; texten ovanför är oförändrad och inte omläst rad för rad). **Godkänd 2026-11-08** (DasKrokodils svar på #916: kriterierna A–F, regionalt viktigt om det täcker ett glapp, och "Om urvalet" publiceras). Texten "Om urvalet" är skriven och publicerad i Om källorna (svenska och översättningar, 2026-11-08). Omarbetat efter DasKrokodils besked samma dag: ensam redaktör, tydligt att det är ett urval, ingen ställning i enskilda frågor, ingen akademisk granskning. Kriterierna och balansmålen nedan är mina förslag. Det som redan är beslutat är markerat med beslutets datum. Riktlinjen innehåller inga historiska uppgifter; den säger hur vi väljer, inte vad som hände.

## Varför den behövs

Globen visar ett urval, inte allt. Historiker, lärare och nyfikna besökare frågar "varför just dessa?", och utan en uttalad riktlinje går svaret inte att ge, och urvalet drar mot det som är lättast att källbelägga: krig, Europa, nyare tid. Täckningsmätningen i november 2026 visade just det (skev balans mot krig, stora tomma celler; se [beslutet om arbetskön 2026-11-07](../beslut/2026-11-07-arbetsko-tackning-balans.md) och `python3 tools/tackning.py`).

## Vad som redan är beslutat

- **Ingen uppgift utan källa**, och inget skrivs ur minnet (CLAUDE.md, källpolicyn).
- **Luckor och balans går före fler krig och fler europeiska händelser** (2026-11-07): förhistoria, antiken i Amerika och Afrika, medeltiden i Asien och händelser som inte är krig prioriteras.
- **Varje paket och version ska ha innehåll från flera världsdelar** (versionsplanen).
- **Listan över det som borde finnas bygger på källor, aldrig på minnet** (täckningsrunda, 2026-11-03). Kärnhändelserna kom ur en lista som DasKrokodil godkände (2026-11-05, [karnhandelser.md](../karnhandelser.md)), i omgångar om högst 20 per pull request.
- **Omstridda gränser** ritas enligt Sveriges officiella hållning, med källa per fall ([omstridda-granser.md](../omstridda-granser.md)).
- **Förhistorien finns** sedan version 7 (beslut om ungefärliga datum och riktning 2026-11-10, #396): händelser med spann och öppen osäkerhet, artlistan (beslut 2026-11-12, #1093) och lagret Människans spridning. Täckningen är ojämn (Amerika och Afrika glest, se [05](05-ux-oversikt.md#känd-ux-skuld)); luckorna går före fler europeiska händelser.

## Förslag på urvalskriterier

En händelse, ett rike eller en fun fact bör uppfylla **A och B**, och **minst ett** av C–E. F är en spärr.

| | Kriterium | Hur det avgörs |
|---|---|---|
| **A** | **Belagd.** Går att källbelägga i öppen källa med årtal och plats. | Källpolicyn; `review` är minst `source-checked` |
| **B** | **Betydelse.** Kärnhändelser: en etablerad referenslista räcker. Allt annat: minst två oberoende referensverk, läroplanen eller etablerade tidslinjer. | Bedömningen skrivs i issuet, med källorna |
| **C** | **Samtidighetsvärde.** Den bidrar till ett oväntat eller lärorikt samband med något på ett annat håll. | Finns en fun fact, en tur eller en jämförelse som använder den? |
| **D** | **Täcker ett glapp.** Den fyller en tom eller tunn cell (period, världsdel eller kategori). | `tools/tackning.py` |
| **E** | **Undervisningsvärde.** Den hör till kursplanens centrala innehåll eller ingår i en tur eller lektion. | Skolverkets öppna text (inte minnet) |
| **F** | **Spärr: kan den visas respektfullt och utan att vilseleda?** Känsliga ämnen och omstridda gränser följer reglerna ovan. | Bilder och gränser enligt CLAUDE.md |

Om ett förslag bara uppfyller B (den är "känd") men förstärker en befintlig slagsida, väntar den tills glappen är åtgärdade.

## Balans: hur vi mäter, inte vilka tal vi siktar på

Jag föreslår **inga siffror** här, eftersom ett mål (till exempel andel krig) är ett val som DasKrokodil ska göra. Förslag på mått som redan finns eller är lätta att få fram:

- Händelser per världsdel, per period (århundrade) och per kategori.
- Andel krig mot övriga kategorier.
- Andel positiva (`tags: framsteg`) mot negativa händelser.
- Andel händelser med bild, andel med två källor.
- Riken per världsdel och period.

Förslag på regel: **varje täckningsrunda** redovisar måtten och rekommenderar nästa omgång mot de tomma cellerna, och varje release-PR säger om balansen blivit bättre eller sämre sedan förra gången.

## Öppenhet mot besökaren

Den publicerade texten "Om urvalet" står under **Källor** (nycklarna `sources.urval.*` i `data/ui/`, `js/ui/sources.js`) och säger:

- att globen visar ett **urval**, gjort av **en person** (DasKrokodil), utan redaktion;
- att saker kommer med utan att redaktören tar ställning i enskilda frågor, och att något finns med är inget ställningstagande;
- att omstridda gränser och statusfrågor följer **Sveriges officiella hållning (UD)**, med källa;
- vad som är känt saknas, och hur man föreslår något (Rapportera faktafel, förslagsformuläret). Texten skrivs på svenska först och översätts samtidigt, enligt språkregeln.

## Vem avgör, och hur ändras listan

- **DasKrokodil är ensam redaktör** och bestämmer. Det finns ingen redaktion och inget externt granskningsorgan.
- **Förslag** kan komma från vem som helst (besökare, agenter, Einzbeng). Ett förslag blir ett issue med motivering mot A–F.
- **DasKrokodil** godkänner listor över nya omgångar, som för kärnhändelserna. Dirigenten (Claude Code på DasKrokodils konto) triagerar.
- Ensam redaktör betyder att kriterierna ska vara **få och lätta att tillämpa**; de är ett stöd, inte en process.
- **Ändrar vi kriterierna** skrivs ett beslut i `docs/beslut/`.

## Beslutade frågor (2026-11-08)

1. Kriterium B: en etablerad referenslista räcker för kärnhändelser; två för allt annat.
2. Regionalt viktigt men okänt utanför regionen: får komma med om det täcker ett glapp (kriterium D).
3. "Om urvalet" publiceras under Källor.
4. Ingen extern bedömare och ingen aktiv sökning efter någon; den som själv hör av sig är välkommen.

## Att kontrollera vid uppdatering

- [x] Har täckningsrapporten ändrat vilka glapp som är störst?
- [x] Har ett nytt beslut ändrat kriterierna?
- [x] Har en granskare (lärare, historiker) ifrågasatt urvalet? Skriv in det i [06](06-granskningsperspektiv.md#8-historiker-och-källgranskare).

**Genomgång inför v6.7.0 (2026-12-06):** läst mot `main` `61486ea`. Kriterierna A–F är oförändrade enligt de beslut som lästs (`docs/beslut/` 2026-11-27–2026-12-05), och ingen granskare har ifrågasatt urvalet i rapporterna 2026-11-28 och 2026-12-04. Två beslut berör urvalet utan att ändra kriterierna: **personer** (2026-12-01: bara avlidna, inga kvoter per världsdel eller kön, DasKrokodil godkänner urvalet före bygget; ingen person är inlagd) och **krigare och vapen som tema** med vanliga händelser (2026-12-01). Frågan till DasKrokodil är om riktlinjen ska hänvisa till dem. Med `python3 tools/tackning.py` 2026-12-06 (2 715 händelser; 827 vid förra genomgången): Europa 1 069 (39 %), Asien 633 (23 %), Amerika 394 (15 %), Afrika 367 (14 %), Oceanien 252 (9 %). Tomma celler finns bara på kategorinivå, till exempel krig och sport i alla världsdelar före 3000 f.Kr., rymden i Amerika i antiken och medeltiden och sport i Oceanien i antiken (resten står i rapportens tabeller); ingen period och världsdel är tom totalt. De tio största relativa luckorna enligt rapporten är förhistorien i Amerika (46 händelser mot 327 väntade), Afrika (59 mot 233), antiken i Amerika (63 mot 231) och förhistorien i Asien (105 mot 336). Krig är 20 % av alla händelser (9 % utan de 321 slag som bara syns i Fokus), taggen `framsteg` täcker under 1 %, 31 % av händelserna har bild och 79 % har minst två källor. Jämförelsen är inte exakt mot förra genomgången (annan mätpunkt, tackning.py har ändrats), och att balansen "blivit bättre eller sämre" är ett värde som DasKrokodil sätter, inte en slutsats här.

**Genomgång inför v6.1.0 (2026-11-09):** läst. Kriterierna är oförändrade och ingen har ifrågasatt urvalet. Riktlinjen vill att varje release-PR säger om balansen blivit bättre eller sämre. Med `python3 tools/tackning.py` mot `main` (827 händelser) jämfört med rapporten 2026-11-07 (763 händelser): antiken har vuxit mest, Asien 38→57, Afrika 19→33 och Amerika 19→33 (täckningsrundans omgångar #761–#763), och Europas andel av totalen har sjunkit från 19,5 % till 18,4 %. Tomma celler kvar: Amerika och Oceanien i förhistorien (Europa och Afrika har en var). Jämförelsen är mot 2026-11-07, inte exakt mot taggen v6.0.0, och räknar inte krig mot övrigt eller positivt mot negativt.
