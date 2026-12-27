# Språkgranskning engelska (en): 68 nya eller ändrade gränssnittstexter

Sammanfattning: Inga fakta ändras i någon text; betydelsen följer svenskan, placeholders ({year}, {name}, {namn}, {n}, {m}, {area}, {title}, {time}, {action}) är intakta, brittisk stavning används och ordlistans termer följs (subject, fact box, Sources, event). Tilltalet är neutralt, inget du/Sie-problem. Inget blockerar. Tre fynd är viktiga (språkfel eller klar avvikelse mot övriga en-texter): `amne.sheetNote`, `amnen.hemvy.besked`, `settings.bigTextNote` (procenttecken). Resten är önskvärda finputsningar. Övriga 50 nycklar är godkända som de står. Antalet oöversatta texter ökar inte (alla 68 finns på en).

## Behöver ändras

Viktigt

1. `amne.sheetNote`
   - Nu: The number is events in the data. Every event has a source; open an event and press Sources.
   - Förslag: The number shows how many events are in the data. Every event has a source: open an event and press Sources.
   - Skäl: "The number is events" är ogrammatiskt. Betydelsen oförändrad.

2. `amnen.hemvy.besked`
   - Nu: We start at {year}: a moment when two things were going on at the same time.
   - Förslag: We start in {year}: a moment when two things were going on at the same time.
   - Skäl: "in" med årtal på engelska, inte "at".

3. `settings.bigTextNote`
   - Nu: Enlarges the interface to 125–150 %, for example for a projector. On smaller screens, such as a phone, it is 125 %.
   - Förslag: Enlarges the interface to 125–150%, for example for a projector. On smaller screens, such as a phone, it becomes 125%.
   - Skäl: Engelskan i övrigt skriver procent utan mellanrum ("Print at 100%", "10% of the slider", `{percent}%`); mellanrumet är svenskt. "becomes" är naturligare än "it is" (sv "blir det").

Önskvärt

4. `marker.person`
   - Nu: individual
   - Förslag: person
   - Skäl: sv "person"; "individual" låter som en statistikterm. Teckenförklaringen (`legend.symbols.person`) säger "a person".

5. `marker.unsure`
   - Nu: uncertain data
   - Förslag: uncertain information
   - Skäl: sv "osäker uppgift"; samma ord som `legend.unsureNote` och `help.m4` ("uncertain information"). "data" låter som mätvärden.

6. `story.mark.end`
   - Nu: End card: how the war ended
   - Förslag: Final card: how the war ended
   - Skäl: övriga en-texter säger "The final card" (`play.finishTitle`).

7. `amne.all`
   - Nu: Simultaneous: all subjects
   - Förslag: At the same time: all subjects
   - Skäl: gränssnittet säger "at the same time" (`amnen.andra`, `ff.relation.together`, `prova.par.point`) och "Meanwhile" för knappen; "Simultaneous" används inte som etikett någon annanstans. Alternativ: "Meanwhile: all subjects" om det är knappens läge (antagande, jag har inte sett var texten visas).

8. `amnen.spela.tragedi`
   - Nu: Paused at a difficult event. Continue when you wish to move on.
   - Förslag: Paused at a difficult event. Continue when you are ready to move on.
   - Skäl: "wish to" är stelt; "are ready to" är naturligt och passar ämnet. Betydelsen oförändrad.

9. `amnen.spela.tom`
   - Nu: Nothing more in this subject from this year on.
   - Förslag: Nothing more in this subject from this year onwards.
   - Skäl: brittiskt, mer idiomatiskt.

10. `amne.goNearest`
    - Nu: Go to the nearest: {year}
    - Förslag: Go to the nearest event: {year}
    - Skäl: "the nearest" utan substantiv låter ofullständigt på engelska. "event" följer av sammanhanget (sv "närmaste" avser närmaste händelse i ämnet); ändrar ingen uppgift.

11. `fel.tour` och `fel.year` (upprepning "could not be … could not be fetched")
    - Nu `fel.tour`: The tour could not be opened because it could not be fetched. Check your connection and try again.
    - Förslag: The tour could not be opened because it could not be loaded. Check your connection and try again.
    - Nu `fel.year`: This year’s events could not be loaded because they could not be fetched. Check your connection and try again.
    - Förslag: This year’s events could not be loaded because they could not be downloaded. Check your connection and try again.
    - Skäl: upprepningen "could not be … could not be" skaver. Svenskan har samma konstruktion, så detta är bara stil; nuvarande text är korrekt och kan lämnas.

12. `fel.empire`
    - Nu: The state {name} could not be loaded and is missing from the map.
    - Förslag: The empire {name} could not be loaded and is missing from the map.
    - Skäl: sv "Riket"; ordlistan har rike = empire (`review.subject.Riket`) och `curve.*` säger "empire". Samtidigt använder teckenförklaringen "States and areas", så det är en avvägning: behåll "state" om {name} oftast är en stat/ett område som inte är ett imperium. Antagande: lämnas åt den som äger termen; låg prioritet.

## Antaganden att kontrollera i koden (inga textändringar)

- `amne.count`, `amne.nearby`: "{n} events" blir "1 events" om n kan vara 1. Svenskan har samma fråga ("1 händelser"). Använd one/other som `time.millionYears` om n kan vara 1.
- `curve.million`: "{n} million km²" är längre än sv "milj. km²" (14 mot 10 tecken med talet); kontrollera att kurvans etikett och aria ryms på 400 px. Kontrollera också att {n} formateras med decimalpunkt på engelska (3.5, inte 3,5).
- `curve.peakAt`/`curve.peakFrom`: "Largest {area}, in {year}" är elliptiskt men läsbart och följer svenskan; behåll. {year} förutsätts komma formaterat med BC/AD enligt ordlistan.
- `detail.handle.*` är sannolikt bara skärmläsartext, så längden spelar ingen roll.
