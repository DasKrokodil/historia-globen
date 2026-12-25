# Provläget 3D-figurer: en gemensam stil för de äldre figurerna (#4906)

Datum: 2026-12-25. DasKrokodil, ordagrant: "Nära figurerna är klara så granska dem och se så att de följer samma stil så att inga ser ut som leksaker" och "Ja till #4929, rita om de äldre figurerna". Gäller bara figurerna i `?prova=figurer` (och de som visas i `?prova=musik`).

## Vad granskningen visade
Alla 342 former på `main` ritades på samma bakgrund, i samma ljus. Krigarna och figurerna i `js/figurer-rymd-och-teknik.js` höll stilen. Resten avvek av samma fem skäl: svarta konturlinjer, kantiga ytor, klara färger, bottenplattor och stolpar som inte finns på förlagan, och skarpa lådkanter som ser ut som klossar.

## Beslut
`js/figurer-stil.js` ger varje figur av kantiga delar samma utseende när den byggs:
1. Inga konturlinjer.
2. Dämpade färger: alla dras mot samma varma gråton som krigarna, de klaraste mest.
3. Runda former är runda, och lådor har avfasade kanter. En form med åtta sidor eller färre är menad att vara kantig och förblir det.
4. Ingen bottenplatta. Det som stod på plattan står på marken. Undantagen, där grunden hör till förlagan eller håller ihop figuren, står i listan `MED_GRUND`.
5. Farkoster i rymden (`FRITT`) har ingen stolpe. De hänger fritt ovanför sin skugga.
6. Lite mörkare mot marken, som hos krigarna.

Stilen gäller automatiskt alla former i `js/figurer.js` som är byggda med `stenDel` med kant eller platta ytor. Figurer med egna skulpterade ytor ändras inte. Inga mått eller kännetecken är ändrade, så inga nya uppgifter behöver källa.

## Kvar
Människor, statyer och djur som är byggda av rör och klot blir lugnare men ser fortfarande ut som dockor. De görs om var för sig i en egen pull request (#4906). Tavlor (`painting`) är oförändrade, eftersom de visar en bild i ram.
