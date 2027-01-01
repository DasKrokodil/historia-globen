# Allmänbildningsquizet: piloten för spåret konst (#1126)

**Datum:** 2027-01-01

## Vad DasKrokodil sa

- "Ja till alla rekommendationer men gör inte 924 nu." (2027-01-01)
- "Gör som rekommenderat" (beslutet 2026-12-01, om piloten i #1126).

Rekommendationen i issuet: ett nytt läge bredvid dagens quiz (inte en ersättning), ett spår i taget, tre nivåer (lätt, medel, proffs; varje fråga får en nivå i datan) och kategorival före start. Piloten: en kategori, högst 20 frågor med år, plats och källa, konst före flaggor.

## Tolkning (inte hans ord)

- **Var läget finns.** En egen rad under För lärare, "Allmänbildning: konst", bredvid Quiz (samma ingång som quizet enligt beslutet 2026-11-14, #1575). Dagens quiz är orört.
- **Två frågetyper.** "Vem har gjort verket?" för verk med en namngiven konstnär och "När gjordes verket?" för föremål utan känd upphovsperson. Fyra svarsalternativ. Facit räknas ur verkets egna fält, och efter svaret visas titel, konstnär, tid, plats och källor.
- **Nivåerna** är en bedömning, inte ett mätt resultat:
  - Lätt: mycket kända verk där felsvaren kommer från helt andra traditioner, eller tidsalternativ med minst 800 år mellan perioderna.
  - Medel: felsvaren ligger närmare, och perioderna minst 300 år isär.
  - Proffs: felsvaren kommer helst ur samma tradition eller motiv, och perioderna minst 150 år isär.
- **Bilderna** kommer från museernas egna servrar under CC0, inte från Wikimedia Commons. Skälet är att molnet får 429 från Wikimedia och att museet både äger föremålet och själv anger licensen. Alla 20 bilder är redan hämtade och incheckade. Saknas en bildfil ändå, visas frågan inte.
- **Museernas poster** är lästa genom deras öppna API (Cleveland: `openaccess-api.clevelandart.org`, Met: `collectionapi.metmuseum.org`). Mets vanliga webbsidor svarade 429 från molnet.
- **Dateringar med "cirka"** visas när museet själv anger att tiden är ungefärlig.
- **Poängen** sparas bara under besöket, som i quizet.

## Verken, källorna och licenserna

Alla källposter står i `data/sources.json` och är öppnade 2027-01-01. Alla bilder är CC0. Alla frågor har granskningsstatus `source-checked`.

| Nivå | Verk | Konstnär | Tid | Plats | Källa |
|---|---|---|---|---|---|
| lätt | Vågen utanför Kanagawa | Katsushika Hokusai | ca 1830–1832 | Japan | Met 45434 |
| lätt | Vetefält med cypresser | Vincent van Gogh | 1889 | Saint-Rémy, Frankrike | Met 436535 och Wikidata Q18689458 |
| lätt | Trädgårdsmästarens hus i Antibes | Claude Monet | 1888 | Antibes, Frankrike | Cleveland 1916.1044 |
| lätt | Fris med dansöser | Edgar Degas | ca 1895 | Frankrike | Cleveland 1946.83 |
| lätt | Blå flodhäst i fajans | okänd | ca 1961–1878 f.Kr. | Meir, Egypten | Met 544227 |
| lätt | Mayakärl med målad gudom | okänd | ca 600–900 | Guatemala | Cleveland 1954.391 |
| medel | Plötslig skur över bron Shin-Ōhashi | Utagawa Hiroshige | 1857 | Japan | Cleveland 1921.318 |
| medel | Branden i parlamentet den 16 oktober 1834 | J. M. W. Turner | 1835 | England | Cleveland 1942.647 |
| medel | Porträtt av Juan Antonio Cuervo | Francisco de Goya | 1819 | Spanien | Cleveland 1943.90 |
| medel | Aposteln Andreas på korset | Caravaggio | 1606–1607 | Neapel, Italien | Cleveland 1976.2 |
| medel | Porträtt av Isabella Brant | Peter Paul Rubens | ca 1620–1625 | Flandern | Cleveland 1947.207 |
| medel | Metallplatta från palatset i Benin | okänd | ca 1500–1699 | Benin, i dagens Nigeria | Cleveland 1999.1 |
| medel | Melonformad vas med grön glasyr | okänd | ca 1100–1199 | Korea | Cleveland 1944.164 |
| proffs | Den heliga familjen med Maria Magdalena | El Greco | ca 1590–1595 | Spanien | Cleveland 1926.247 |
| proffs | Blommande prydnadsapel | Shen Zhou | 1500 | Kina | Cleveland 1997.101 |
| proffs | Landskap efter Guo Zhongshu | Bada Shanren | ca 1680–1705 | Kina | Cleveland 1955.36 |
| proffs | Skymning i vildmarken | Frederic Edwin Church | 1860 | New York, USA | Cleveland 1965.233 |
| proffs | Kärl format som ett porträtthuvud | okänd | ca 200–550 | Perus nordkust | Cleveland 1930.627 |
| proffs | Kunglig mottagning i ett landskap | okänd | 1444 | Shiraz, Iran | Cleveland 1956.10.a |
| proffs | Humayun besegrar afghanerna | okänd | ca 1590 | Indien, vid mogulhovet | Cleveland 1971.77 |

Fördelning: Europa 8, Asien 7, Afrika 2, Amerika 3, Oceanien 0.

## Vad som hoppades över, och varför

- **Vermeer, Bruegel, David med flera:** museets post gav ingen plats, och den engelska Wikipedia svarade 429. Frågor utan belagd plats togs inte med.
- **Rembrandt och verk märkta "ateljé" eller "tillskrivet":** en gissa-konstnären-fråga ska ha ett säkert svar.
- **Bada Shanrens "Fiskar och klippor":** rullen är så bred att den inte går att se på en mobil. Ett annat verk av honom används.
- **Rituella eller heliga föremål:** togs inte med i piloten.
- **Oceanien:** inget verk med lika säker datering hittades i de två museerna. Det bör rättas om spåret byggs ut.
- **Arkitektur, flaggor, musik, språk och film:** utanför piloten.
- **"Visas på globen":** att visa verkets år och plats på globen efter svaret är inte byggt.
- **Fler kategorier:** kategorivalet visar bara Konst. Det får fler val när nästa spår kommer.

## Benin-plattan

Cleveland-museets beskrivning säger att brittiska soldater tog plattan från palatset när de intog Benin 1897. Det står i frågans not och visas efter svaret.

## Att granska före release

Historikern (med geografen vid behov) granskar frågorna och felsvaren, tillgänglighetsgranskaren det nya läget, och ett översättningspass texterna på `en`, `de`, `es` och `fr`.
