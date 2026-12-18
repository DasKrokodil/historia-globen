# Personer: urvalet mot den fullständiga poolen (#3108, del av #161 och #2643)

Uppdaterar förslaget om 100 personer i [personurval.md](../issue-2643/personurval.md) mot poängkörningen över **alla 3 000 kandidater** (`data/utkast/teman/personer-poang.json`, körning 48506396235, `tools/personpoang.py`) och mot DasKrokodils ändringar 2026-12-10 ([beslutet](../../beslut/2026-12-10-personer-urval-andrat-161.md)). Fokus är världshistorien: personer som man bara måste känna till. **Ingen person är källkontrollerad**; uppgifterna är Wikidatas (CC0), uppslagsverken är inte öppnade. Inget skrivs in i `data/`.

## Kortfattat
- Körningen: 3 000 kandidater, 938 levande bortsorterade, 2 062 avlidna. 63 klarar tröskeln 260 med minst ett fält.
- **Lista: 115 personer** (A 63, D 8, B 29, K 15). Över 100 är tillåtet (upp till 150; tröskeln höjs inte för att klippa).
- **A:** alla 60 från förslaget kvarstår, inklusive Charlie Chaplin. Nya: Christofer Columbus (262), Michael Jackson (342) och Marilyn Monroe (261), eftersom populärmusik och film nu räknas som konst.
- **D, utsedda av DasKrokodil:** Marco Polo (228), Ferdinand Magellan (210), Vasco da Gama (196). De ligger under tröskeln och tas med på ditt beslut, inte på poäng. Elvis Presley (230) och Walt Disney (231) ligger också här, liksom James Cook (201), Roald Amundsen (202) och Jurij Gagarin (220): de ligger under tröskeln och är med på ditt beslut 2026-12-10 att de självklart ska vara med.
- **B och K:** de regionala delarna är oförändrade i princip och har fått mindre plats i dokumentet. Omstridda ledare behålls (Mugabe, Marcos, Saddam Hussein), Franciskus behålls. Akira Kurosawa (191) är tillbaka i B eftersom film räknas, och Hokusai (189) går ur. Marlene Dietrich (219) är ny i K.
- James Cook (201), Roald Amundsen (202) och Jurij Gagarin (220) är tillagda i D på DasKrokodils beslut 2026-12-10. Upp till 150 personer är tillåtet.

## Hur listan togs fram
1. **A:** avlidna med minst ett fält och minst 260 poäng. Att personen har ett fält avgörs ur yrkenas etiketter (P106); vilket fält det är har bedömts för hand (se tabellen).
2. **D:** namngivna av DasKrokodil.
3. **B:** de som har högst poäng i sin kulturkrets bland dem under tröskeln (3, 2 eller 1 per krets enligt beslutet 2026-12-09). Skriptets koordinatrutor är för grova, så kretsen är bedömd efter kultur och inte bara födelseort (Camus, Orwell, Tolkien och Freddie Mercury är därför inte med som krets-företrädare). Det är min bedömning och finns radvis i tabellen.
4. **K:** kvinnor med 208–259 poäng, plus högst poängsatta kvinna i de kretsar som saknade en.

## Ändringar mot förslaget om 370
Nya: Columbus, Michael Jackson, Marilyn Monroe, Marco Polo, Magellan, da Gama, Elvis Presley, Walt Disney, James Cook, Roald Amundsen, Jurij Gagarin (A/D); Kofi Annan, Robert Mugabe, Franciskus, Ferdinand Marcos, Saddam Hussein (B); Sarah Bernhardt, Marlene Dietrich, Corazon Aquino (K).
Ur: Desmond Tutu, Fidel Castro, Sukarno, Hammurabi (alla ersatta av högre poäng i B, och Nadine Gordimer flyttad från B till K). Hokusai föreslogs tidigare i stället för Kurosawa men är nu inte med.

## Frågor till DasKrokodil
1. **Ali Khamenei (174) och Franciskus** har dödsdatum i Wikidata; datumen och posterna öppnas mot källa i #2644.
2. Skriptets filer i `personer-poang.json` för 45 personer som tidigare saknade fält är uppdaterade för hand ur Wikidata (populärmusik och film räknas nu); resten av filen får samma regel nästa gång arbetsflödet körs.

## Tabell: de 115 personerna
Årsräkningen är astronomisk (0 = 1 f.Kr., −383 = 384 f.Kr.). Fältet är **bedömt**: för personer från förslaget om 370 samma fält som där, för nya min bedömning. Skriptets automatiska fält (ur yrkesetiketterna) blev fel för flera och har rättats, se Begränsningar. Poängen är språkversioner (sitelinks) plus antal uppslagsverksfamiljer med identifierare i Wikidata.

### A. Global tröskel (minst 260 poäng), 63 personer

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ osäkert) | Kön | Fält (bedömt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 1 | Jesus | Q302 | -6–30 | man | religion | 366 (348/18) | A | förslaget nr 1 |
| 2 | William Shakespeare | Q692 | 1564–1616 | man | konst | 349 (336/13) | A | förslaget nr 2 |
| 3 | Adolf Hitler | Q352 | 1889–1945 | man | politik | 347 (329/18) | A | förslaget nr 3 |
| 4 | Aristoteles | Q868 | -383–-321 | man | idéer | 344 (320/24) | A | förslaget nr 4 |
| 5 | Michael Jackson | Q2831 | 1958–2009 | man | konst | 342 (325/17) | A | ny |
| 6 | Albert Einstein | Q937 | 1879–1955 | man | vetenskap | 342 (323/19) | A | förslaget nr 5 |
| 7 | Karl Marx | Q9061 | 1818–1883 | man | idéer | 333 (314/19) | A | förslaget nr 6 |
| 8 | Konfucius | Q4604 | -551–-478 | man | idéer | 332 (316/16) | A | förslaget nr 7 |
| 9 | Leonardo da Vinci | Q762 | 1452–1519 | man | konst | 327 (309/18) | A | förslaget nr 8 |
| 10 | Platon | Q859 | -426–-346 | man | idéer | 326 (304/22) | A | förslaget nr 9 |
| 11 | Isaac Newton | Q935 | 1642–1727 | man | vetenskap | 321 (305/16) | A | förslaget nr 10 |
| 12 | Ronald Reagan | Q9960 | 1911–2004 | man | politik | 320 (306/14) | A | förslaget nr 11 |
| 13 | Vladimir Lenin | Q1394 | 1870–1924 | man | politik | 314 (297/17) | A | förslaget nr 12 |
| 14 | Abraham Lincoln | Q91 | 1809–1865 | man | politik | 312 (297/15) | A | förslaget nr 14 |
| 15 | Muhammed | Q9458 | 571–632 | man | religion | 312 (293/19) | A | förslaget nr 13 |
| 16 | Nelson Mandela | Q8023 | 1918–2013 | man | politik | 310 (298/12) | A | förslaget nr 15 |
| 17 | Napoleon I | Q517 | 1769–1821 | man | politik | 304 (289/15) | A | förslaget nr 16 |
| 18 | Mahatma Gandhi | Q1001 | 1869–1948 | man | politik | 303 (288/15) | A | förslaget nr 17 |
| 19 | Julius Caesar | Q1048 | -99–-43 | man | politik | 301 (285/16) | A | förslaget nr 18 |
| 20 | Lev Tolstoj | Q7243 | 1828–1910 | man | konst | 299 (283/16) | A | förslaget nr 20 |
| 21 | Josef Stalin | Q855 | 1878–1953 | man | politik | 299 (281/18) | A | förslaget nr 19 |
| 22 | Charles Darwin | Q1035 | 1809–1882 | man | vetenskap | 298 (281/17) | A | förslaget nr 21 |
| 23 | Johann Wolfgang von Goethe | Q5879 | 1749–1832 | man | konst | 298 (281/17) | A | förslaget nr 22 |
| 24 | Sokrates | Q913 | -469–-398 | man | idéer | 297 (278/19) | A | förslaget nr 23 |
| 25 | Dante Alighieri | Q1067 | 1265–1321 | man | konst | 295 (273/22) | A | förslaget nr 24 |
| 26 | Galileo Galilei | Q307 | 1564–1642 | man | vetenskap | 292 (271/21) | A | förslaget nr 25 |
| 27 | George Washington | Q23 | 1732–1799 | man | politik | 291 (275/16) | A | förslaget nr 27 |
| 28 | Ludwig van Beethoven | Q255 | 1770–1827 | man | konst | 291 (275/16) | A | förslaget nr 28 |
| 29 | Gautama Buddha | Q9441 | -562–-482 | man | religion | 291 (279/12) | A | förslaget nr 26 |
| 30 | Wolfgang Amadeus Mozart | Q254 | 1756–1791 | man | konst | 287 (275/12) | A | förslaget nr 29 |
| 31 | Alexander den store | Q8409 | -355–-322 | man | politik | 285 (267/18) | A | förslaget nr 30 |
| 32 | Martin Luther | Q9554 | 1483–1546 | man | religion | 283 (261/22) | A | förslaget nr 31 |
| 33 | Winston Churchill | Q8016 | 1874–1965 | man | politik | 281 (266/15) | A | förslaget nr 32 |
| 34 | Vincent van Gogh | Q5582 | 1853–1890 | man | konst | 280 (268/12) | A | förslaget nr 33 |
| 35 | Charlie Chaplin | Q882 | 1889–1977 | man | konst | 280 (265/15) | A | förslaget nr 34 |
| 36 | René Descartes | Q9191 | 1596–1650 | man | idéer | 280 (257/23) | A | förslaget nr 35 |
| 37 | Victor Hugo | Q535 | 1802–1885 | man | konst | 279 (269/10) | A | förslaget nr 36 |
| 38 | Voltaire | Q9068 | 1694–1778 | man | idéer | 278 (259/19) | A | förslaget nr 37 |
| 39 | Pablo Picasso | Q5593 | 1881–1973 | man | konst | 277 (266/11) | A | förslaget nr 38 |
| 40 | Michelangelo | Q5592 | 1475–1564 | man | konst | 275 (260/15) | A | förslaget nr 39 |
| 41 | Immanuel Kant | Q9312 | 1724–1804 | man | idéer | 275 (257/18) | A | förslaget nr 40 |
| 42 | Friedrich Nietzsche | Q9358 | 1844–1900 | man | idéer | 275 (257/18) | A | förslaget nr 41 |
| 43 | Johann Sebastian Bach | Q1339 | 1685–1750 | man | konst | 273 (259/14) | A | förslaget nr 42 |
| 44 | Sigmund Freud | Q9215 | 1856–1939 | man | vetenskap | 272 (254/18) | A | förslaget nr 43 |
| 45 | Fjodor Dostojevskij | Q991 | 1821–1881 | man | konst | 271 (258/13) | A | förslaget nr 44 |
| 46 | Elizabeth II av Storbritannien | Q9682 | 1926–2022 | kvinna | politik | 270 (256/14) | A | förslaget nr 45 |
| 47 | Martin Luther King | Q8027 | 1929–1968 | man | idéer | 269 (254/15) | A | förslaget nr 46 |
| 48 | Mustafa Kemal Atatürk | Q5152 | 1881–1938 | man | politik | 268 (253/15) | A | förslaget nr 48 |
| 49 | Thomas Edison | Q8743 | 1847–1931 | man | vetenskap | 268 (257/11) | A | förslaget nr 47 |
| 50 | Vergilius | Q1398 | -69–-18 | man | konst | 266 (248/18) | A | förslaget nr 52 |
| 51 | Charles Dickens | Q5686 | 1812–1870 | man | konst | 266 (251/15) | A | förslaget nr 51 |
| 52 | Mark Twain | Q7245 | 1835–1910 | man | konst | 266 (253/13) | A | förslaget nr 49 |
| 53 | John F. Kennedy | Q9696 | 1917–1963 | man | politik | 266 (252/14) | A | förslaget nr 50 |
| 54 | Augustus | Q1405 | -62–14 | man | politik | 265 (248/17) | A | förslaget nr 54 |
| 55 | Miguel de Cervantes | Q5682 | 1547–1616 | man | konst | 265 (251/14) | A | förslaget nr 53 |
| 56 | Marie Curie | Q7186 | 1867–1934 | kvinna | vetenskap | 264 (252/12) | A | förslaget nr 55 |
| 57 | Arkimedes | Q8739 | -286–-211 | man | vetenskap | 264 (247/17) | A | förslaget nr 56 |
| 58 | Franklin D. Roosevelt | Q8007 | 1882–1945 | man | politik | 263 (250/13) | A | förslaget nr 57 |
| 59 | Rabindranath Tagore | Q7241 | 1861–1941 | man | konst | 262 (250/12) | A | förslaget nr 58 |
| 60 | Christofer Columbus | Q7322 | 1451–1506 | man | upptäckt och resor | 262 (244/18) | A | ny |
| 61 | Marilyn Monroe | Q4616 | 1926–1962 | kvinna | konst | 261 (244/17) | A | ny |
| 62 | H.C. Andersen | Q5673 | 1805–1875 | man | konst | 260 (246/14) | A | förslaget nr 59 |
| 63 | Aleksandr Pusjkin | Q7200 | 1799–1837 | man | konst | 260 (245/15) | A | förslaget nr 60 |

### D. Utsedda av DasKrokodil 2026-12-10, 8 personer

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ osäkert) | Kön | Fält (bedömt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 64 | Marco Polo | Q6101 | 1254–1324 | man | upptäckt och resor | 228 (215/13) | D | ny |
| 65 | Ferdinand Magellan | Q1496 | 1480–1521 | man | upptäckt och resor | 210 (197/13) | D | ny |
| 66 | Vasco da Gama | Q7328 | 1469–1524 | man | upptäckt och resor | 196 (185/11) | D | ny |
| 67 | Elvis Presley | Q303 | 1935–1977 | man | konst | 230 (216/14) | D | ny |
| 68 | Walt Disney | Q8704 | 1901–1966 | man | konst | 231 (219/12) | D | ny |
| 69 | James Cook | Q7324 | 1728–1779 | man | upptäckt och resor | 201 (186/15) | D | ny |
| 70 | Roald Amundsen | Q926 | 1872–1928 | man | upptäckt och resor | 202 (191/11) | D | ny |
| 71 | Jurij Gagarin | Q7327 | 1934–1968 | man | upptäckt och resor | 220 (206/14) | D | ny |

### B. Kompletterande väg in (poäng under tröskeln), 29 personer

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ osäkert) | Kön | Fält (bedömt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 72 | Avicenna | Q8011 | 980–1037 | man | vetenskap | 217 (195/22) | B: Iransk kulturkrets, nr 1 av 3 | förslaget nr 69 |
| 73 | Omar Khayyam | Q35900 | 1048–1131 | man | konst | 183 (169/14) | B: Iransk kulturkrets, nr 2 av 3 | förslaget nr 70 |
| 74 | Muhammad ibn Musa al-Khwarizmi | Q9038 | 780–850 | man | vetenskap | 180 (168/12) | B: Iransk kulturkrets, nr 3 av 3 | förslaget nr 71 |
| 75 | Djingis khan | Q720 | 1162–1227 | man | politik | 227 (212/15) | B: Stäpp och Centralasien, nr 1 av 2 | förslaget nr 72 |
| 76 | Timur Lenk | Q8462 | 1336–1405 | man | politik | 178 (163/15) | B: Stäpp och Centralasien, nr 2 av 2 | förslaget nr 73 |
| 77 | Kofi Annan | Q1254 | 1938–2018 | man | politik | 189 (178/11) | B: Afrika söder om Sahara, nr 1 av 3 | ny |
| 78 | Kwame Nkrumah | Q8620 | 1909–1972 | man | politik | 175 (161/14) | B: Afrika söder om Sahara, nr 2 av 3 | förslaget nr 63 |
| 79 | Robert Mugabe | Q10707 | 1924–2019 | man | politik | 149 (139/10) | B: Afrika söder om Sahara, nr 3 av 3 | ny |
| 80 | Naguib Mahfouz | Q7176 | 1911–2006 | man | konst | 183 (174/9) | B: Arabisk-islamisk värld, nr 1 av 3 | förslaget nr 66 |
| 81 | Ibn Khaldun | Q9294 | 1332–1406 | man | idéer | 182 (169/13) | B: Arabisk-islamisk värld, nr 2 av 3 | förslaget nr 67 |
| 82 | Ibn Battuta | Q7331 | 1304–1368 | man | upptäckt och resor | 182 (168/14) | B: Arabisk-islamisk värld, nr 3 av 3 | förslaget nr 68 |
| 83 | Mao Zedong | Q5816 | 1893–1976 | man | politik | 250 (236/14) | B: Kina, nr 1 av 3 | förslaget nr 79 |
| 84 | Lao Zi | Q9333 | -603–-499~ | man | idéer | 231 (218/13) | B: Kina, nr 2 av 3 | förslaget nr 80 |
| 85 | Qin Shi Huangdi | Q7192 | -258–-209 | man | politik | 211 (200/11) | B: Kina, nr 3 av 3 | förslaget nr 81 |
| 86 | Franciskus | Q450675 | 1936–2025 | man | religion | 252 (240/12) | B: Latinamerika, nr 1 av 3 | ny |
| 87 | Che Guevara | Q5809 | 1928–1967 | man | politik | 241 (227/14) | B: Latinamerika, nr 2 av 3 | förslaget nr 86 |
| 88 | Gabriel García Márquez | Q5878 | 1927–2014 | man | konst | 222 (210/12) | B: Latinamerika, nr 3 av 3 | förslaget nr 87 |
| 89 | Jawaharlal Nehru | Q1047 | 1889–1964 | man | politik | 207 (196/11) | B: Sydasien, nr 1 av 3 | förslaget nr 76 |
| 90 | Ashoka | Q8589 | -303–-231 | man | politik | 192 (180/12) | B: Sydasien, nr 2 av 3 | förslaget nr 77 |
| 91 | Indira Gandhi | Q1149 | 1917–1984 | kvinna | politik | 188 (175/13) | B: Sydasien, nr 3 av 3 | förslaget nr 78 |
| 92 | Kleopatra VII av Egypten | Q635 | -68–-29 | kvinna | politik | 188 (175/13) | B: Egypten (faraonisk/ptolemaisk), nr 1 av 2 | förslaget nr 61 |
| 93 | Tutankhamon | Q12154 | -1342–-1323 | man | politik | 124 (114/10) | B: Egypten (faraonisk/ptolemaisk), nr 2 av 2 | förslaget nr 62 |
| 94 | Basho | Q5676 | 1644–1694 | man | konst | 215 (203/12) | B: Japan, nr 1 av 2 | förslaget nr 82 |
| 95 | Akira Kurosawa | Q8006 | 1910–1998 | man | konst | 191 (178/13) | B: Japan, nr 2 av 2 | förslaget nr 83 |
| 96 | Ho Chi Minh | Q36014 | 1890–1969 | man | politik | 166 (153/13) | B: Sydöstasien, nr 1 av 2 | förslaget nr 84 |
| 97 | Ferdinand Marcos | Q1463 | 1917–1989 | man | politik | 148 (138/10) | B: Sydöstasien, nr 2 av 2 | ny |
| 98 | Süleyman I | Q8474 | 1494–1566 | man | politik | 164 (154/10) | B: Osmansk-turkisk, nr 1 av 1 | förslaget nr 74 |
| 99 | Ernest Rutherford | Q9123 | 1871–1937 | man | vetenskap | 189 (175/14) | B: Oceanien, nr 1 av 1 | förslaget nr 89 |
| 100 | Saddam Hussein | Q1316 | 1937–2006 | man | politik | 183 (172/11) | B: Mesopotamien, nr 1 av 1 | ny |

### K. Kontrollrunden, 15 personer (stryks rad för rad)

| Nr | Namn (Wikidata) | Q-id | Född–död (astr. år, ~ osäkert) | Kön | Fält (bedömt) | Poäng (språkv./uppslagsverk) | Väg in | Mot förslaget om 370 |
|---|---|---|---|---|---|---|---|---|
| 101 | Margaret Thatcher | Q7416 | 1925–2013 | kvinna | politik | 222 (211/11) | K | förslaget nr 90 |
| 102 | Jane Austen | Q36322 | 1775–1817 | kvinna | konst | 218 (206/12) | K | förslaget nr 91 |
| 103 | Frida Kahlo | Q5588 | 1907–1954 | kvinna | konst | 214 (201/13) | K | förslaget nr 92 |
| 104 | Moder Teresa | Q30547 | 1910–1997 | kvinna | religion | 214 (201/13) | K | förslaget nr 93 |
| 105 | Jeanne d’Arc | Q7226 | 1412–1431 | kvinna | religion | 214 (199/15) | K | förslaget nr 94 |
| 106 | Agatha Christie | Q35064 | 1890–1976 | kvinna | konst | 212 (200/12) | K | förslaget nr 95 |
| 107 | Rosa Luxemburg | Q7231 | 1871–1919 | kvinna | politik | 209 (195/14) | K | förslaget nr 96 |
| 108 | Elisabet I av England | Q7207 | 1533–1603 | kvinna | politik | 209 (194/15) | K | förslaget nr 97 |
| 109 | Sarah Bernhardt | Q4605 | 1844–1923 | kvinna | konst | 211 (195/16) | K | ny |
| 110 | Marlene Dietrich | Q4612 | 1901–1992 | kvinna | konst | 219 (204/15) | K | ny |
| 111 | Aisha | Q4730963 | 614–678 | kvinna | religion | 120 (108/12) | K | förslaget nr 98 |
| 112 | Änkekejsarinnan Cixi | Q47842 | 1835–1908 | kvinna | politik | 113 (102/11) | K | förslaget nr 99 |
| 113 | Murasaki Shikibu | Q81731 | 978–1014 | kvinna | konst | 173 (163/10) | K | förslaget nr 100 |
| 114 | Nadine Gordimer | Q47619 | 1923–2014 | kvinna | konst | 141 (129/12) | K | förslaget nr 64 |
| 115 | Corazon Aquino | Q1480 | 1933–2009 | kvinna | politik | 121 (112/9) | K | ny |

## Fördelning (information, styr inte urvalet)
Världsdel: Europa 59, Asien 29, Amerika 17, Afrika 10. Kön: 95 män, 20 kvinnor. Fält (bedömt): politik 39, konst 37, idéer 12, vetenskap 11, religion 8, upptäckt och resor 8.

## Begränsningar
- Uppslagsverken är inte öppnade; alla poäng är screeningmått. Ingen person är `source-checked`.
- **Det automatiska fältet i `personer-poang.json` duger inte som facit.** Det räknar yrkesetiketter och blev fel för 19 av de första 112: Aristoteles (vetenskap → idéer); Konfucius (konst → idéer); Leonardo da Vinci (vetenskap → konst); Platon (konst → idéer); René Descartes (vetenskap → idéer); Voltaire (konst → idéer); Immanuel Kant (vetenskap → idéer); Friedrich Nietzsche (konst → idéer); Martin Luther King (religion → idéer); Elvis Presley (politik → konst); Omar Khayyam (vetenskap → konst); Timur Lenk ((krigare, erövrare) → politik); Robert Mugabe (idéer → politik); Ibn Battuta (vetenskap → upptäckt och resor); Lao Zi (konst → idéer); Moder Teresa (konst → religion); Jeanne d’Arc (politik → religion); Rosa Luxemburg (idéer → politik); Aisha (konst → religion). Fältet sätts därför per person i #2644 ur källan. Fält och kulturkrets är bedömningar. Wikidatas osäkra och flera födelse- och dödsår står i `personer-poang.json`; #2644 löser dem mot källa.
- Poängkörningen gjordes 2026-12-10 mot Wikidata; posterna kan ändras.

## Tillägg 2026-12-18: elva avlidna kvinnor (kontrollrunden K2, [beslut](../../beslut/2026-12-18-personer-urval-161.md))

Byggda i `data/handelser/` med en öppnad Wikipedia-artikel per person (högst `source-checked`).

| Namn | Q-id | Född–död (astr. år, ~ osäkert) | Fält | Världsdel |
|---|---|---|---|---|
| Hatshepsut | Q129234 | -1504~–-1457~ | politik | Afrika |
| Sapfo | Q17892 | -629~–-569~ | konst | Europa |
| Hypatia | Q11903 | 360~–415 | vetenskap | Afrika |
| Wu Zetian | Q9738 | 624–705 | politik | Asien |
| Hildegard av Bingen | Q70991 | 1098~–1179 | religion | Europa |
| Yaa Asantewaa | Q467803 | 1840~–1921 | politik | Afrika |
| Harriet Tubman | Q102870 | 1822~–1913 | politik | Amerika |
| Mary Wollstonecraft | Q101638 | 1759–1797 | idéer | Europa |
| Wangari Maathai | Q46795 | 1940–2011 | natur och politik | Afrika |
| Liliʻuokalani | Q107288 | 1838–1917 | politik | Oceanien |
| Benazir Bhutto | Q34413 | 1953–2007 | politik | Asien |
