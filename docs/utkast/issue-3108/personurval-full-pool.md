# Personer: urvalet mot den fullständiga poolen (#3108, del av #161 och #2643)

Uppdaterar förslaget om 100 personer i [personurval.md](../issue-2643/personurval.md) (pool om 370) mot poängkörningen över **alla 3 000 kandidater**: `data/utkast/teman/personer-poang.json` (körning 48506396235, `tools/personpoang.py`). Reglerna är beslutet [2026-12-09](../../beslut/2026-12-09-personer-urval-godkant-161.md): tröskel 260, populärmusik och film räknas inte som konst, steg B med 3, 2 och 1 per krets, kontrollrunda K, upptäcktsresande som sjätte fält. **Ingen person är källkontrollerad**; alla uppgifter är Wikidatas (CC0) och uppslagsverken är inte öppnade. Inget skrivs in i `data/`.

## Kortfattat
- Körningen: 3 000 kandidater, 938 levande bortsorterade, 2 062 avlidna, inga saknade poster. 63 når 260 poäng (förslaget: 60).
- **Lista: 104 personer** (A 61, B 29, K 14), förslaget hade 100. Över 100 är tillåtet (upp till 150, beslut 8 i urvalsreglerna), tröskeln höjs inte för att klippa.
- **A är i stort sett oförändrad:** alla 60 klarar fortfarande tröskeln. Nytt: Christofer Columbus (262). Två som klarar 260 är utsorterade av beslutet om populärmusik och film: Michael Jackson (342) och Marilyn Monroe (inget fältyrke); se fråga 1 för Chaplin.
- **B ändras mest**, eftersom poolen på 370 inte täckte de regionala kandidaterna (se nedan). 14 ändringar.
- **Upptäcktsresande:** bara Columbus klarar tröskeln. Marco Polo (228), Magellan (210), da Gama (196), Amundsen (202) och Gagarin (220) ligger under och är europeiska/ryska, så det finns ingen regional väg in. Ibn Battuta (182) är med via B; Zheng He (161) är fjärde i Kina och kommer inte med.

## Hur listan togs fram
1. **A:** avlidna med minst ett fält och minst 260 poäng. Fältet är automatiskt ur yrkenas etiketter (P106). Populärmusik och film ger inget fält på egen hand (Michael Jackson via "composer" är därför struken manuellt).
2. **B:** högst poäng per kulturkrets bland dem under tröskeln. Skriptets kulturkrets är en grov koordinatruta och blev **för grov**: Albert Camus, Velázquez och Vasco da Gama hamnade i "Arabisk-islamisk värld", Orwell och Kipling i "Sydasien", Tolkien och Freddie Mercury i "Afrika söder om Sahara", Marco Polo i "Kina". Jag har därför bedömt kretsen efter vilken kultur personen tillhör, inte bara födelseorten, och uteslutit sådana. Det är **min bedömning** och den är radvis redovisad nedan. Skriptets rutor bör inte användas för mer än en första sortering.
3. **K:** kvinnor med 208–259 poäng, plus högst poängsatta kvinna i kretsar som saknar en.

## Ändringar mot förslaget om 370
Nya: Christofer Columbus (A, 262); Kofi Annan (B, Afrika, 189), Robert Mugabe (B, Afrika, 149); Franciskus (B, Latinamerika, 252); Katsushika Hokusai (B, Japan, 189); Ferdinand Marcos (B, Sydöstasien, 148); Saddam Hussein (B, Mesopotamien, 183); Sarah Bernhardt (K, 211); Corazon Aquino (K, 121).
Ur: Desmond Tutu (129, B → under de tre i Afrika), Fidel Castro (221, fjärde i Latinamerika efter Franciskus), Akira Kurosawa (191, filmregissör räknas inte som konst; ersatt av Hokusai), Sukarno (140, ersatt av Marcos 148), Hammurabi (137, ersatt av Saddam Hussein 183 enligt poängen). Nadine Gordimer går från B till K (hon är kretsens högst poängsatta kvinna). Aisha, Cixi, Murasaki Shikibu är kvar i K.

## Frågor till DasKrokodil (med rekommendation)
1. **Charlie Chaplin (A, 280)** har filmregissör, skådespelare och kompositör som yrken. Beslutet säger att film inte räknas som konst. Rekommendation: stryk honom (A blir 60), annars är regeln inte konsekvent. Samma fråga gäller i mindre grad Sarah Bernhardt (K, scenskådespelare) och Mother Teresas automatiska fält.
2. **Omstridda ledare i B** (beslut 5 tillåter dem, med neutral text): Robert Mugabe, Ferdinand Marcos och Saddam Hussein kommer in på poäng. Rekommendation: behåll, men Mesopotamien har Hammurabi (137) och Saladin (172) som mindre laddade alternativ. Vill du ha Saladin i stället för Saddam Hussein, säg till.
3. **Franciskus (B, Latinamerika, 252)** är född i kretsen men verkade i Rom. Rekommendation: behåll enligt regeln (född i kretsen, högst poäng); annars är Fidel Castro nästa.
4. **Ali Khamenei (174)** och Franciskus har dödsdatum i Wikidata (annars hade de sorterats bort som levande); datumen och posterna måste öppnas mot källa i #2644. Khamenei är inte med i listan (Iran: Avicenna, Omar Khayyam och al-Khwarizmi går före).
5. **Korea** saknar krets i beslutet (Kim Il Sung 176 skulle vara högst). Rekommendation: ingen ändring utan ditt beslut.
6. **Kretsarna Stäpp och Centralasien, Osmansk-turkisk, Oceanien och Egypten** har få eller inga kvinnor i poolen med de här rutorna: ingen toppkvinna lades till. Zaha Hadid (108, född i Mesopotamien) är inte med; hennes kretstillhörighet är osäker och kan prövas i #2644.

## Tabell: de 104 personerna
Årsräkningen är astronomisk (0 = 1 f.Kr., −383 = 384 f.Kr.). Fältet är automatiskt och en bedömning. Poängen är språkversioner (sitelinks) plus antal uppslagsverksfamiljer med identifierare i Wikidata.

### A. Global tröskel (minst 260 poäng), 61 personer

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ = osäkert) | Kön | Fält (automatiskt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 1 | Jesus | Q302 | -6–30 | man | religion | 366 (348/18) | A | förslaget nr 1 |
| 2 | William Shakespeare | Q692 | 1564–1616 | man | konst | 349 (336/13) | A | förslaget nr 2 |
| 3 | Adolf Hitler | Q352 | 1889–1945 | man | politik | 347 (329/18) | A | förslaget nr 3 |
| 4 | Aristoteles | Q868 | -383–-321 | man | vetenskap | 344 (320/24) | A | förslaget nr 4 |
| 5 | Albert Einstein | Q937 | 1879–1955 | man | vetenskap | 342 (323/19) | A | förslaget nr 5 |
| 6 | Karl Marx | Q9061 | 1818–1883 | man | idéer | 333 (314/19) | A | förslaget nr 6 |
| 7 | Konfucius | Q4604 | -551–-478 | man | konst | 332 (316/16) | A | förslaget nr 7 |
| 8 | Leonardo da Vinci | Q762 | 1452–1519 | man | vetenskap | 327 (309/18) | A | förslaget nr 8 |
| 9 | Platon | Q859 | -426–-346 | man | konst | 326 (304/22) | A | förslaget nr 9 |
| 10 | Isaac Newton | Q935 | 1642–1727 | man | vetenskap | 321 (305/16) | A | förslaget nr 10 |
| 11 | Ronald Reagan | Q9960 | 1911–2004 | man | politik | 320 (306/14) | A | förslaget nr 11 |
| 12 | Vladimir Lenin | Q1394 | 1870–1924 | man | politik | 314 (297/17) | A | förslaget nr 12 |
| 13 | Abraham Lincoln | Q91 | 1809–1865 | man | politik | 312 (297/15) | A | förslaget nr 14 |
| 14 | Muhammed | Q9458 | 571–632 | man | religion | 312 (293/19) | A | förslaget nr 13 |
| 15 | Nelson Mandela | Q8023 | 1918–2013 | man | politik | 310 (298/12) | A | förslaget nr 15 |
| 16 | Napoleon I | Q517 | 1769–1821 | man | politik | 304 (289/15) | A | förslaget nr 16 |
| 17 | Mahatma Gandhi | Q1001 | 1869–1948 | man | politik | 303 (288/15) | A | förslaget nr 17 |
| 18 | Julius Caesar | Q1048 | -99–-43 | man | politik | 301 (285/16) | A | förslaget nr 18 |
| 19 | Lev Tolstoj | Q7243 | 1828–1910 | man | konst | 299 (283/16) | A | förslaget nr 20 |
| 20 | Josef Stalin | Q855 | 1878–1953 | man | politik | 299 (281/18) | A | förslaget nr 19 |
| 21 | Charles Darwin | Q1035 | 1809–1882 | man | vetenskap | 298 (281/17) | A | förslaget nr 21 |
| 22 | Johann Wolfgang von Goethe | Q5879 | 1749–1832 | man | konst | 298 (281/17) | A | förslaget nr 22 |
| 23 | Sokrates | Q913 | -469–-398 | man | idéer | 297 (278/19) | A | förslaget nr 23 |
| 24 | Dante Alighieri | Q1067 | 1265–1321 | man | konst | 295 (273/22) | A | förslaget nr 24 |
| 25 | Galileo Galilei | Q307 | 1564–1642 | man | vetenskap | 292 (271/21) | A | förslaget nr 25 |
| 26 | George Washington | Q23 | 1732–1799 | man | politik | 291 (275/16) | A | förslaget nr 27 |
| 27 | Ludwig van Beethoven | Q255 | 1770–1827 | man | konst | 291 (275/16) | A | förslaget nr 28 |
| 28 | Gautama Buddha | Q9441 | -562–-482 | man | religion | 291 (279/12) | A | förslaget nr 26 |
| 29 | Wolfgang Amadeus Mozart | Q254 | 1756–1791 | man | konst | 287 (275/12) | A | förslaget nr 29 |
| 30 | Alexander den store | Q8409 | -355–-322 | man | politik | 285 (267/18) | A | förslaget nr 30 |
| 31 | Martin Luther | Q9554 | 1483–1546 | man | religion | 283 (261/22) | A | förslaget nr 31 |
| 32 | Winston Churchill | Q8016 | 1874–1965 | man | politik | 281 (266/15) | A | förslaget nr 32 |
| 33 | Vincent van Gogh | Q5582 | 1853–1890 | man | konst | 280 (268/12) | A | förslaget nr 33 |
| 34 | Charlie Chaplin | Q882 | 1889–1977 | man | konst | 280 (265/15) | A | förslaget nr 34 |
| 35 | René Descartes | Q9191 | 1596–1650 | man | vetenskap | 280 (257/23) | A | förslaget nr 35 |
| 36 | Victor Hugo | Q535 | 1802–1885 | man | konst | 279 (269/10) | A | förslaget nr 36 |
| 37 | Voltaire | Q9068 | 1694–1778 | man | konst | 278 (259/19) | A | förslaget nr 37 |
| 38 | Pablo Picasso | Q5593 | 1881–1973 | man | konst | 277 (266/11) | A | förslaget nr 38 |
| 39 | Michelangelo | Q5592 | 1475–1564 | man | konst | 275 (260/15) | A | förslaget nr 39 |
| 40 | Immanuel Kant | Q9312 | 1724–1804 | man | vetenskap | 275 (257/18) | A | förslaget nr 40 |
| 41 | Friedrich Nietzsche | Q9358 | 1844–1900 | man | konst | 275 (257/18) | A | förslaget nr 41 |
| 42 | Johann Sebastian Bach | Q1339 | 1685–1750 | man | konst | 273 (259/14) | A | förslaget nr 42 |
| 43 | Sigmund Freud | Q9215 | 1856–1939 | man | vetenskap | 272 (254/18) | A | förslaget nr 43 |
| 44 | Fjodor Dostojevskij | Q991 | 1821–1881 | man | konst | 271 (258/13) | A | förslaget nr 44 |
| 45 | Elizabeth II av Storbritannien | Q9682 | 1926–2022 | kvinna | politik | 270 (256/14) | A | förslaget nr 45 |
| 46 | Martin Luther King | Q8027 | 1929–1968 | man | religion | 269 (254/15) | A | förslaget nr 46 |
| 47 | Mustafa Kemal Atatürk | Q5152 | 1881–1938 | man | politik | 268 (253/15) | A | förslaget nr 48 |
| 48 | Thomas Edison | Q8743 | 1847–1931 | man | vetenskap | 268 (257/11) | A | förslaget nr 47 |
| 49 | Vergilius | Q1398 | -69–-18 | man | konst | 266 (248/18) | A | förslaget nr 52 |
| 50 | Charles Dickens | Q5686 | 1812–1870 | man | konst | 266 (251/15) | A | förslaget nr 51 |
| 51 | Mark Twain | Q7245 | 1835–1910 | man | konst | 266 (253/13) | A | förslaget nr 49 |
| 52 | John F. Kennedy | Q9696 | 1917–1963 | man | politik | 266 (252/14) | A | förslaget nr 50 |
| 53 | Augustus | Q1405 | -62–14 | man | politik | 265 (248/17) | A | förslaget nr 54 |
| 54 | Miguel de Cervantes | Q5682 | 1547–1616 | man | konst | 265 (251/14) | A | förslaget nr 53 |
| 55 | Marie Curie | Q7186 | 1867–1934 | kvinna | vetenskap | 264 (252/12) | A | förslaget nr 55 |
| 56 | Arkimedes | Q8739 | -286–-211 | man | vetenskap | 264 (247/17) | A | förslaget nr 56 |
| 57 | Franklin D. Roosevelt | Q8007 | 1882–1945 | man | politik | 263 (250/13) | A | förslaget nr 57 |
| 58 | Rabindranath Tagore | Q7241 | 1861–1941 | man | konst | 262 (250/12) | A | förslaget nr 58 |
| 59 | Christofer Columbus | Q7322 | 1451–1506 | man | upptäckt och resor | 262 (244/18) | A | ny |
| 60 | H.C. Andersen | Q5673 | 1805–1875 | man | konst | 260 (246/14) | A | förslaget nr 59 |
| 61 | Aleksandr Pusjkin | Q7200 | 1799–1837 | man | konst | 260 (245/15) | A | förslaget nr 60 |

### B. Regional väg in, 29 personer

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ = osäkert) | Kön | Fält (automatiskt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 62 | Avicenna | Q8011 | 980–1037 | man | vetenskap | 217 (195/22) | B: Iransk kulturkrets, nr 1 av 3 | förslaget nr 69 |
| 63 | Omar Khayyam | Q35900 | 1048–1131 | man | vetenskap | 183 (169/14) | B: Iransk kulturkrets, nr 2 av 3 | förslaget nr 70 |
| 64 | Muhammad ibn Musa al-Khwarizmi | Q9038 | 780–850 | man | vetenskap | 180 (168/12) | B: Iransk kulturkrets, nr 3 av 3 | förslaget nr 71 |
| 65 | Djingis khan | Q720 | 1162–1227 | man | politik | 227 (212/15) | B: Stäpp och Centralasien, nr 1 av 2 | förslaget nr 72 |
| 66 | Timur Lenk | Q8462 | 1336–1405 | man | (inget; krigare och erövrare) | 178 (163/15) | B: Stäpp och Centralasien, nr 2 av 2 | förslaget nr 73 |
| 67 | Kofi Annan | Q1254 | 1938–2018 | man | politik | 189 (178/11) | B: Afrika söder om Sahara, nr 1 av 3 | ny |
| 68 | Kwame Nkrumah | Q8620 | 1909–1972 | man | politik | 175 (161/14) | B: Afrika söder om Sahara, nr 2 av 3 | förslaget nr 63 |
| 69 | Robert Mugabe | Q10707 | 1924–2019 | man | idéer | 149 (139/10) | B: Afrika söder om Sahara, nr 3 av 3 | ny |
| 70 | Naguib Mahfouz | Q7176 | 1911–2006 | man | konst | 183 (174/9) | B: Arabisk-islamisk värld, nr 1 av 3 | förslaget nr 66 |
| 71 | Ibn Khaldun | Q9294 | 1332–1406 | man | idéer | 182 (169/13) | B: Arabisk-islamisk värld, nr 2 av 3 | förslaget nr 67 |
| 72 | Ibn Battuta | Q7331 | 1304–1368 | man | vetenskap | 182 (168/14) | B: Arabisk-islamisk värld, nr 3 av 3 | förslaget nr 68 |
| 73 | Mao Zedong | Q5816 | 1893–1976 | man | politik | 250 (236/14) | B: Kina, nr 1 av 3 | förslaget nr 79 |
| 74 | Lao Zi | Q9333 | -603–-499~ | man | konst | 231 (218/13) | B: Kina, nr 2 av 3 | förslaget nr 80 |
| 75 | Qin Shi Huangdi | Q7192 | -258–-209 | man | politik | 211 (200/11) | B: Kina, nr 3 av 3 | förslaget nr 81 |
| 76 | Franciskus | Q450675 | 1936–2025 | man | religion | 252 (240/12) | B: Latinamerika, nr 1 av 3 | ny |
| 77 | Che Guevara | Q5809 | 1928–1967 | man | politik | 241 (227/14) | B: Latinamerika, nr 2 av 3 | förslaget nr 86 |
| 78 | Gabriel García Márquez | Q5878 | 1927–2014 | man | konst | 222 (210/12) | B: Latinamerika, nr 3 av 3 | förslaget nr 87 |
| 79 | Jawaharlal Nehru | Q1047 | 1889–1964 | man | politik | 207 (196/11) | B: Sydasien, nr 1 av 3 | förslaget nr 76 |
| 80 | Ashoka | Q8589 | -303–-231 | man | politik | 192 (180/12) | B: Sydasien, nr 2 av 3 | förslaget nr 77 |
| 81 | Indira Gandhi | Q1149 | 1917–1984 | kvinna | politik | 188 (175/13) | B: Sydasien, nr 3 av 3 | förslaget nr 78 |
| 82 | Kleopatra VII av Egypten | Q635 | -68–-29 | kvinna | politik | 188 (175/13) | B: Egypten (faraonisk/ptolemaisk), nr 1 av 2 | förslaget nr 61 |
| 83 | Tutankhamon | Q12154 | -1342–-1323 | man | politik | 124 (114/10) | B: Egypten (faraonisk/ptolemaisk), nr 2 av 2 | förslaget nr 62 |
| 84 | Basho | Q5676 | 1644–1694 | man | konst | 215 (203/12) | B: Japan, nr 1 av 2 | förslaget nr 82 |
| 85 | Katsushika Hokusai | Q5586 | 1760–1849 | man | konst | 189 (178/11) | B: Japan, nr 2 av 2 | ny |
| 86 | Ho Chi Minh | Q36014 | 1890–1969 | man | politik | 166 (153/13) | B: Sydöstasien, nr 1 av 2 | förslaget nr 84 |
| 87 | Ferdinand Marcos | Q1463 | 1917–1989 | man | politik | 148 (138/10) | B: Sydöstasien, nr 2 av 2 | ny |
| 88 | Süleyman I | Q8474 | 1494–1566 | man | politik | 164 (154/10) | B: Osmansk-turkisk, nr 1 av 1 | förslaget nr 74 |
| 89 | Ernest Rutherford | Q9123 | 1871–1937 | man | vetenskap | 189 (175/14) | B: Oceanien, nr 1 av 1 | förslaget nr 89 |
| 90 | Saddam Hussein | Q1316 | 1937–2006 | man | politik | 183 (172/11) | B: Mesopotamien, nr 1 av 1 | ny |

### K. Kontrollrunden, 14 personer (DasKrokodil stryker rad för rad)

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ = osäkert) | Kön | Fält (automatiskt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 91 | Margaret Thatcher | Q7416 | 1925–2013 | kvinna | politik | 222 (211/11) | K | förslaget nr 90 |
| 92 | Jane Austen | Q36322 | 1775–1817 | kvinna | konst | 218 (206/12) | K | förslaget nr 91 |
| 93 | Frida Kahlo | Q5588 | 1907–1954 | kvinna | konst | 214 (201/13) | K | förslaget nr 92 |
| 94 | Moder Teresa | Q30547 | 1910–1997 | kvinna | konst | 214 (201/13) | K | förslaget nr 93 |
| 95 | Jeanne d’Arc | Q7226 | 1412–1431 | kvinna | politik | 214 (199/15) | K | förslaget nr 94 |
| 96 | Agatha Christie | Q35064 | 1890–1976 | kvinna | konst | 212 (200/12) | K | förslaget nr 95 |
| 97 | Rosa Luxemburg | Q7231 | 1871–1919 | kvinna | idéer | 209 (195/14) | K | förslaget nr 96 |
| 98 | Elisabet I av England | Q7207 | 1533–1603 | kvinna | politik | 209 (194/15) | K | förslaget nr 97 |
| 99 | Sarah Bernhardt | Q4605 | 1844–1923 | kvinna | konst | 211 (195/16) | K | ny |
| 100 | Aisha | Q4730963 | 614–678 | kvinna | konst | 120 (108/12) | K | förslaget nr 98 |
| 101 | Änkekejsarinnan Cixi | Q47842 | 1835–1908 | kvinna | politik | 113 (102/11) | K | förslaget nr 99 |
| 102 | Murasaki Shikibu | Q81731 | 978–1014 | kvinna | konst | 173 (163/10) | K | förslaget nr 100 |
| 103 | Nadine Gordimer | Q47619 | 1923–2014 | kvinna | konst | 141 (129/12) | K | förslaget nr 64 |
| 104 | Corazon Aquino | Q1480 | 1933–2009 | kvinna | politik | 121 (112/9) | K | ny |

## Fördelning (information, styr inte urvalet)
Världsdel (verksamhets-/födelseort enligt Wikidata): Europa 54, Asien 28, Amerika 12, Afrika 10, Oceanien 0 (Rutherford får Europa eftersom hans verksamhetsort är där; födelseorten är Nya Zeeland). Kön: 86 män, 18 kvinnor (17 %; förslaget om 100 hade 16 kvinnor av 100). Fält: konst 37, politik 37, vetenskap 17, religion 6, idéer 5, upptäckt och resor 1 (primärfält; flera personer har fler fält).

## Begränsningar
- Uppslagsverken är inte öppnade; alla poäng är screeningmått. Ingen person är `source-checked`.
- Fält och kulturkrets är bedömningar (se ovan); skriptets kulturkrets i `personer-poang.json` är en grov ruta och ska inte läsas som facit.
- Wikidatas osäkra och flera födelse- och dödsår står i `personer-poang.json` (`flera`, `precision`); #2644 ska lösa dem mot källa.
- Poängkörningen gjordes 2026-12-10 mot Wikidata; posterna kan ändras.
