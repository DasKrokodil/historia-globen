# Första besöket: förstudie (#2559)

**Rekommendation att bekräfta:** ett stilla Visste du?-kort för befintligt startår 1325, med endast kortets egna händelsemarkörer. Inga riken, religioner eller fristående översiktsmarkörer från start. Ingen välkomstmodal eller automatisk bläddring. Ingen produktkod har ändrats.

**Underlag:** `038390a4`, `data/vyer.json`, `js/main.js` och `js/start-view.js`. Nuvarande förval är Översikt (`events`, `funfacts`, `areas`). Två nya Chromium-kontexter utan tidigare sidlagring eller delad adress visade 1325 vid 1400 och 400 px. På datorn syntes Visste du?-knappen; på mobilen en hopfälld kortrad utan berättelsetext. [Nulägesbilder och observationer](https://github.com/DasKrokodil/historia-globen/tree/861c371b/issue-2559) finns på skarmbilder. Ingen lärare eller elev har användartestat förslaget.

## Svar på frågorna

| Fråga | Rekommendation | Motivering att pröva |
|---|---|---|
| Bara kort eller markörer? | **Kortet plus dess egna markerade händelser.** | Text och karta får ett gemensamt ärende. Prototypen måste bevisa att kartan inte blir tom när vanliga händelselagret är av. |
| Vilket år? | **1325 för ett helt nytt besök.** | Återanvänder startläget i #1317. Kortet måste gälla det visade året. Delad adress, språkbyte och tur behåller sitt år. |
| Välkomsttext? | **En kort rad vid kortet**, exempelvis »Jämför händelser som pågick samtidigt.« | Ger riktning utan en modal. Vänta på besökarens Nästa; rotera eller bläddra inte automatiskt. |

## UX- och lärarperspektiv

Hypotesen är att färre oberoende lager gör kopplingen mellan text och karta tydligare. För åk 4–6: be eleven hitta två platser och beskriva vad som var samtidigt. För åk 7–9: öppna en källa och skilj samtidighet från orsak. Detta är pedagogiska antaganden, inte observerade undervisningsresultat.

Under kortet föreslås **Visa riken**, som aktiverar rikeslagret, och **Fler lager**, som öppnar befintliga lagermenyn. Övriga vyer finns kvar där. Markera att startvyn är ett urval. Vid 400 px föreslås befintligt halvt arkläge med läsbar berättelse; kartan, året och vägen vidare ska gå att använda utan att kortet stängs. Tangentbordsfokus måste återvända till öppnaren när kortet stängs.

## Villkor för prototypen

- **Företräde:** delad adress och tur/lektion först; därefter ett uttryckligt sparat vyval; sist nytt förval. Äldre länkar med bara år/kamera behåller kompatibilitetsförvalet för lager de inte anger. Skriv inte över en länk med lagrade val.
- **Lagring:** spara besökarens uttryckliga val, inte ett automatiskt förval som eget val. Okänt id, trasig JSON och blockerad lagring ska fungera utan konsolfel. Språkbyte är inte ett nytt besök.
- **Reservlägen:** visa laddning först. Saknas kort för året, förklara och erbjud Händelser/Lager. Hitta inte på innehåll eller flytta året i hemlighet.
- **Språk och ärlighet:** produkttext på alla fem språk; behåll källor, osäkerhet och skillnaden mellan samtidighet och orsak. Skoltexternas du-form följer befintliga regler.

**Efter bekräftelse:** prova nytt besök, återbesök, äldre årslänk, full delad adress och tur/lektion på dator, 400 px och alla språk. Låt en lärare pröva om uppgiften förstås. Inga nya issues har skapats. **DasKrokodils bekräftelse av de tre rekommendationerna krävs före bygget.**
