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

Stilen gäller automatiskt alla former i `js/figurer.js` som är byggda med `stenDel` med kant eller platta ytor. Figurer med egna skulpterade ytor ändras inte. Stilen ändrar inga kännetecken, så inga nya uppgifter behöver källa. Det som lyser glöder svagt i stället för att se ut som neon.

Tre äldre figurer blev av med symboler som såg ut som leksaksdelar: vågorna ovanför sjökabeln, landningsbanan under rymdfärjan och de klara färgerna i fiberknippet.

## Omskulpterade figurer
Människor, statyer och djur som var byggda av rör och klot räckte det inte att putsa. De är gjorda om som hela ytor med samma metod som krigarna, i samma ställning och med samma kännetecken som förut. Socklarna är borta, utom Kolossens fundament, Kristusstatyns berg och Monolitens trappsteg, som hör till verken.

- **Statyer och skulpturer:** David (Michelangelo), Venus från Milo, Nike, Nefertiti, Tänkaren, Sfinxen, Tutankhamuns mask, Pietà, terrakottaarmén, Laokoongruppen, Venus från Willendorf, Lejonmänniskan, Kristusstatyn, Augustus, Diskuskastaren, David (Donatello), Apollo och Daphne, Teresas extas, Ifehuvudet, Beninplattan, Nokhuvudet, Olmekhuvudet, Amor och Psyche, Degas dansös, Monoliten, Dansande Shiva, Kungastatyn, Poseidon, Bältespännarna, Den lilla sjöjungfrun, Jason, Den fredlöse, Sankt Göran, Solvagnen, Frihetsgudinnan, Kolossen på Rhodos, Zeus i Olympia, Lewiskungen, väktaren i San Agustín.
- **Djur:** ko, lama, slädhund, kamel, mammut, hästhuvud.
- **Övrigt:** teatermasker, hjärta, roddbåt, kören i sångarbågen. Människor i små scener har samma stenton på huvudet som krigarna, ingen hudfärg.

Verken som är huvuden eller masker har enkla ansiktsdrag, eftersom dragen är verket. Regeln om inga ansiktsdrag gäller krigartyperna.

## Kvar
Tavlor (`painting`) är oförändrade, eftersom de visar en bild i ram. Figurer i nya moduler (#4904) granskas när de är inne på `main`.
