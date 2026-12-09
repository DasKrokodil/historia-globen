# Personer: förslag på urval om 100 personer (#2643, del av #161)

**Status:** GODKÄNT 2026-12-09 enligt rekommendationerna i frågeavsnittet (beslut: [2026-12-09-personer-urval-godkant-161](../../beslut/2026-12-09-personer-urval-godkant-161.md)). Ursprungligen FÖRSLAG för DasKrokodils godkännande. Inget är skrivet in i `data/` och ingenting i `data/handelser/` eller `data/events.json` har rörts. Filen läses inte av appen. Gjord av Claude Code (2026-12-09), underlag: kandidatlistan `data/utkast/teman/personer.json` ([#2584](https://github.com/DasKrokodil/historia-globen/issues/2584)) och urvalsreglerna i [docs/beslut/2026-12-01-personer-urvalsregler-161.md](../../beslut/2026-12-01-personer-urvalsregler-161.md) ([#2642](https://github.com/DasKrokodil/historia-globen/issues/2642)).

## Kortfattat

- **100 personer** i tre steg: **A** global tröskel (60 personer), **B** regional väg in (29 personer) och **K** kontrollrunda (11 förslag på tillägg, alla kvinnor). Tak enligt beslut 8: 100 i första omgången. Alla 100 är avlidna.
- **Slagsidan finns kvar och är störst i steg A.** Europa är 73 % av A, 49 % av A+B och 51 % av alla 100 (kandidatlistan har 54 %). Män är 97 % av A, 94 % av A+B och 84 % av alla (kandidatlistan har 82 % män).
- **Kvinnorna kommer nästan bara med för att vi tittade efter dem.** Med tröskel och regional väg ensamma är bara 5 av 89 personer kvinnor. De 11 i kontrollrunden är förslag på tillägg som DasKrokodil kan godkänna eller stryka rad för rad. Det är en korrigering efter resultatet, inte en kvot (se rapporten).
- Alla uppgifter (år, födelseort, kön, yrken, språkversioner, bildläge) är lästa ur den öppnade Wikidata-posten per person (CC0), **inte** ur minnet. **Ingen andra källa är öppnad än** och inga uppslagsverksartiklar är öppnade; det görs per person i bygget (#2644). Se avsnittet Begränsningar.
- Personer utan öppnad Wikidata-post finns inte i tabellen. Fältindelningen (politik, vetenskap, konst, religion, idéer) och kulturkretsarna är **min bedömning**, inte Wikidata.

## Så har urvalsreglerna i #2642 tillämpats

| Regel (punkt i beslutet) | Hur den tillämpats här |
|---|---|
| 1 och 9. Bara avlidna, levande filtreras bort före poängsättning | Varje person har ett dödsdatum (P570) i den öppnade posten. En kandidat utan P570 räknas som levande och är struken. Av de hämtade posterna gällde det: Wole Soyinka (Q41488), Barack Obama (Q76), Donald Trump (Q22686), Vladimir Putin (Q7747), George W. Bush (Q207), Joe Biden (Q6279), Bill Gates (Q5284), Jimmy Wales (Q181), Shakira (Q34424). Bara de 370 posterna i min pool är hämtade (se Begränsningar). |
| 2. Inga kvoter per världsdel eller kön | Ingen kvot är använd i A och B. Fördelningen redovisas nedan som information. Kontrollrundan K är det beslutet kallar "tillägg föreslås med skäl" och är separat märkt. |
| 3. DasKrokodil godkänner före bygget | Inget skrivs i `data/`. Tabellen är förslaget. |
| 4. Källor | Wikidata (CC0) är öppnad per person. En andra källa, och uppslagsverken, återstår per person i #2644. Därför är ingen person här `source-checked`; alla är `draft`-underlag. |
| 7. Global tröskel | **A.** Poäng = antal språkversioner (sitelinks i Wikidata-posten) + antal oberoende uppslagsverk (se nedan). Förslag på tröskel: **260 poäng** (DasKrokodil fastställer den på provurvalet nedan). Alla avlidna i de fem fälten med minst 260 kommer med och ingen tas bort av regionala skäl. |
| 7. Regional väg in | **B.** Per kulturkrets de som har högst poäng bland dem som inte redan klarat tröskeln. Kulturkretsarna och antalet per krets (Iransk kulturkrets: 3 st; Afrika söder om Sahara: 3 st; Arabisk-islamisk värld: 3 st; Kina: 3 st; Latinamerika: 3 st; Sydasien: 3 st; Stäpp och Centralasien (mongoliskt-turkiskt): 2 st; Egypten (faraonisk/ptolemaisk): 2 st; Japan: 2 st; Sydöstasien: 2 st; Osmansk-turkisk: 1 st; Oceanien: 1 st; Mesopotamien: 1 st) är mina val och den mest godtyckliga delen; antalet är 3 för de stora kretsarna, 2 för mellanstora och 1 för små. Kretsarna är en grov indelning av kandidatlistan, inte ett historiskt facit. Regionala vägen räknas utanför tröskeln. |
| 7. Öppen redovisning | Poäng, språkversioner, uppslagsverk och väg står på varje rad; fördelningar finns nedan. |
| 7. Kontrollrunda | **K.** Fördelningen avviker kraftigt (A: 97 % män). Kontrollrunden gjordes bland dem som precis missade tröskeln med samma mått: alla kvinnor i fälten med 0,8 till 1,0 gånger tröskeln (208 till 259 poäng), och dessutom den högst poängsatta kvinnan i varje kulturkrets som saknade kvinna i A och B. |
| 7. Samtidighet som skiljekriterium | Behövdes inte: ingen oavgjord vid tröskeln eller vid kretsarnas gränser. Samtidighet är inte beräknad. |
| 8. Tak | 100 personer, alltså inom 100 (150 är övre gräns). Fler än så klarar tröskeln om den sänks (se känslighet nedan), och då ska tröskeln höjas, inte listan klippas. |
| 10. Datamodellen | Inte rörd. Inga `born`/`died`/`kind` skrivs. |

**Poängen i detalj.** *Språkversioner* är antalet `sitelinks` i den öppnade Wikidata-posten (alla Wikimedia-projekt, inte bara Wikipedia). *Uppslagsverk* är antalet olika uppslagsverksfamiljer vars identifierare finns i posten (till exempel Britannica, Treccani, Larousse, Svenskt biografiskt lexikon, TDV Islam Ansiklopedisi, Encyclopaedia of Islam; Treccanis olika verk räknas som ett). Listan med de identifierare jag räknat står sist. Identifierarens finnas i Wikidata är ett **screeningmått**: jag har inte öppnat artikeln i uppslagsverket.

## Tabell: de 100 personerna

Årsräkningen är **astronomisk**: år 0 = 1 f.Kr., N f.Kr. skrivs som 1 minus N (till exempel −383 = 384 f.Kr.). Wikidatas JSON saknar år 0 och jag har lagt till 1 på alla år före vår tideräkning vid läsningen. `~` framför ett år betyder att Wikidata anger lägre precision än år (årtionde, sekel). **Världsdel** är födelseorten enligt kandidatlistan (samma som i #2584), alltså inte nödvändigtvis där livsverket gjordes. Kolumnen *Språkv./uppslagsverk* är antalet språkversioner och antalet uppslagsverksfamiljer. *Bild* är om Wikidata har en bild (P18, 100 av 100 har); licensen är inte kontrollerad.

### A. Global tröskel (minst 260 poäng), 60 personer

| Nr | Namn (Wikidata sv/en) | Wikidata | Född (astr. år) | Död (astr. år) | Världsdel (födelseort enl. kandidatlistan) | Födelseort; land/område (Wikidata P19; P27) | Kön (P21) | Fält: yrken (P106, engelska) | Väg in | Språkv./uppslagsverk | Bild (P18) | Anmärkning |
|---:|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Jesus | Q302 | ~−4 (5 f.Kr.) | 30 | Asien | Bethlehem, Nazareth; Herodian Kingdom of Judea | man | religion: preacher, prophet, carpenter | A: poäng 366 | 348/18 | ja | födelse: precision 8 (osäkert); Wikidata har flera födelseår (astr.): -6, -4, -1; Wikidata har flera dödsår (astr.): 30, 33 |
| 2 | William Shakespeare | Q692 | 1564 | 1616 | Europa | Stratford-upon-Avon, Stratford-on-Avon; Kingdom of England | man | konst: playwright, poet, stage actor | A: poäng 349 | 336/13 | ja |  |
| 3 | Adolf Hitler | Q352 | 1889 | 1945 | Europa | Adolf Hitler's birth house, Braunau am Inn; Cisleithania, Austria, German Reich, Nazi Germany | man | politik: soldier, painter, political writer | A: poäng 347 | 329/18 | ja |  |
| 4 | Aristoteles | Q868 | −383 (384 f.Kr.) | −321 (322 f.Kr.) | Europa | Stageira; – | man | idéer: biologist, cosmologist, logician | A: poäng 344 | 320/24 | ja | Wikidata har flera födelseår (astr.): -383, -382 |
| 5 | Albert Einstein | Q937 | 1879 | 1955 | Europa | Ulm; statelessness, Switzerland, Cisleithania, Weimar Republic, G | man | vetenskap: patent examiner, university teacher, theoretical physicist | A: poäng 342 | 323/19 | ja |  |
| 6 | Karl Marx | Q9061 | 1818 | 1883 | Europa | Trier; Kingdom of Prussia, statelessness, United Kingdom of Great B | man | idéer: economist, journalist, historian | A: poäng 333 | 314/19 | ja |  |
| 7 | Konfucius | Q4604 | −550 (551 f.Kr.) | −478 (479 f.Kr.) | Asien | Qufu; Lu | man | idéer: philosopher, teacher, writer | A: poäng 332 | 316/16 | ja | Wikidata har flera födelseår (astr.): -551, -550 |
| 8 | Leonardo da Vinci | Q762 | 1452 | 1519 | Europa | Anchiano; Republic of Florence | man | konst: painter, engineer, astronomer | A: poäng 327 | 309/18 | ja |  |
| 9 | Platon | Q859 | ~−427 (428 f.Kr.) | ~−347 (348 f.Kr.) | Europa | Athens; Classical Athens | man | idéer: philosopher, epigrammatist, poet | A: poäng 326 | 304/22 | ja | födelse: precision 8 (osäkert); Wikidata har flera födelseår (astr.): -428, -427, -426; döds: precision 8 (osäkert); Wikidata har flera dödsår (astr.): -347, -346 |
| 10 | Isaac Newton | Q935 | 1642 | 1727 | Europa | Woolsthorpe Manor, Woolsthorpe-by-Colsterworth; Kingdom of England, Kingdom of Great Britain, United Kingdom | man | vetenskap: mathematician, physicist, philosopher | A: poäng 321 | 305/16 | ja | Wikidata har flera födelseår (astr.): 1642, 1643 |
| 11 | Ronald Reagan | Q9960 | 1911 | 2004 | Amerika | Tampico, Birthplace of Ronald Reagan; United States | man | politik: television actor, film actor, politician | A: poäng 320 | 306/14 | ja |  |
| 12 | Vladimir Lenin | Q1394 | 1870 | 1924 | Europa | Ulyanovsk; Russian Empire, Russian Socialist Federative Soviet Republic | man | politik: politician, writer, economist | A: poäng 314 | 297/17 | ja |  |
| 13 | Muhammed | Q9458 | 571 | 632 | Asien | Mecca; – | man | religion: prophet, herder, consignor | A: poäng 312 | 293/19 | ja | Wikidata har flera födelseår (astr.): 570, 571 |
| 14 | Abraham Lincoln | Q91 | 1809 | 1865 | Amerika | Sinking Spring Farm, Hodgenville; United States | man | politik: politician, postmaster, lawyer | A: poäng 312 | 297/15 | ja |  |
| 15 | Nelson Mandela | Q8023 | 1918 | 2013 | Afrika | Mvezo; South Africa | man | politik: politician, autobiographer, lawyer | A: poäng 310 | 298/12 | ja |  |
| 16 | Napoleon I | Q517 | 1769 | 1821 | Europa | Ajaccio; France | man | politik: politician, art collector, emperor | A: poäng 305 | 289/16 | ja |  |
| 17 | Mahatma Gandhi | Q1001 | 1869 | 1948 | Asien | Porbandar; British Raj, Dominion of India, India | man | politik: politician, barrister, political writer | A: poäng 303 | 288/15 | ja |  |
| 18 | Julius Caesar | Q1048 | −99 (100 f.Kr.) | −43 (44 f.Kr.) | Europa | Rome; Ancient Rome | man | politik: orator, memoirist, ruler | A: poäng 301 | 285/16 | ja | Wikidata har flera födelseår (astr.): -101, -99 |
| 19 | Josef Stalin | Q855 | 1878 | 1953 | Asien | Gori; Russian Empire, Russian Socialist Federative Soviet Republic | man | politik: politician, revolutionary, publicist | A: poäng 299 | 281/18 | ja | Wikidata har flera födelseår (astr.): 1878, 1879 |
| 20 | Lev Tolstoj | Q7243 | 1828 | 1910 | Europa | Yasnaya Polyana; Russian Empire | man | konst: writer, playwright, philosopher | A: poäng 299 | 283/16 | ja |  |
| 21 | Charles Darwin | Q1035 | 1809 | 1882 | Europa | (etikett saknas), Shrewsbury; United Kingdom of Great Britain and Ireland | man | vetenskap: geologist, explorer, travel writer | A: poäng 298 | 281/17 | ja |  |
| 22 | Johann Wolfgang von Goethe | Q5879 | 1749 | 1832 | Europa | Frankfurt; Duchy of Saxe-Weimar-Eisenach | man | konst: theatre manager, botanist, politician | A: poäng 298 | 281/17 | ja |  |
| 23 | Sokrates | Q913 | −469 (470 f.Kr.) | −398 (399 f.Kr.) | Europa | Alopeke, Athens; Classical Athens | man | idéer: philosopher, teacher, writer | A: poäng 297 | 278/19 | ja |  |
| 24 | Dante Alighieri | Q1067 | 1265 | 1321 | Europa | Florence; Republic of Florence | man | konst: poet, writer, prose writer | A: poäng 295 | 273/22 | ja |  |
| 25 | Galileo Galilei | Q307 | 1564 | 1642 | Europa | Pisa; Duchy of Florence, Grand Duchy of Tuscany | man | vetenskap: astronomer, philosopher, mathematician | A: poäng 292 | 271/21 | ja |  |
| 26 | Gautama Buddha | Q9441 | ~−499 (500 f.Kr.) | ~−499 (500 f.Kr.) | Asien | Lumbini; – | man | religion: Buddhist monk, philosopher, founder of religion | A: poäng 291 | 279/12 | ja | födelse: precision 6 (osäkert); Wikidata har flera födelseår (astr.): -622, -562, -499; döds: precision 6 (osäkert); Wikidata har flera dödsår (astr.): -542, -499, -482 |
| 27 | George Washington | Q23 | 1732 | 1799 | Amerika | Westmoreland County, George Washington Birthplace ; Kingdom of Great Britain, United States | man | politik: politician, farmer, cartographer | A: poäng 291 | 275/16 | ja |  |
| 28 | Ludwig van Beethoven | Q255 | 1770 | 1827 | Europa | Bonn; Electorate of Cologne, Austrian Empire | man | konst: composer, pianist, conductor | A: poäng 291 | 275/16 | ja |  |
| 29 | Wolfgang Amadeus Mozart | Q254 | 1756 | 1791 | Europa | Salzburg; Archduchy of Austria, Prince-Archbishopric of Salzburg, Holy | man | konst: composer, music educator, pianist | A: poäng 287 | 275/12 | ja |  |
| 30 | Alexander den store | Q8409 | −355 (356 f.Kr.) | −322 (323 f.Kr.) | Europa | Pella; Macedonia | man | politik: politician, military leader, monarch | A: poäng 285 | 267/18 | ja |  |
| 31 | Martin Luther | Q9554 | 1483 | 1546 | Europa | Eisleben; Holy Roman Empire, Electorate of Saxony | man | religion: translator, theologian, lawyer | A: poäng 283 | 261/22 | ja |  |
| 32 | Winston Churchill | Q8016 | 1874 | 1965 | Europa | Blenheim Palace, Woodstock; United Kingdom, United Kingdom of Great Britain and Ireland | man | politik: politician, journalist, painter | A: poäng 281 | 266/15 | ja |  |
| 33 | Vincent van Gogh | Q5582 | 1853 | 1890 | Europa | Zundert; Kingdom of the Netherlands | man | konst: painter, botanical illustrator, draftsperson | A: poäng 280 | 268/12 | ja |  |
| 34 | Charlie Chaplin | Q882 | 1889 | 1977 | Europa | Walworth; United Kingdom of Great Britain and Ireland, United Kingdom | man | konst: film director, composer, film actor | A: poäng 280 | 265/15 | ja |  |
| 35 | René Descartes | Q9191 | 1596 | 1650 | Europa | Descartes; France | man | idéer: philosopher, mathematician, musicologist | A: poäng 280 | 257/23 | ja |  |
| 36 | Victor Hugo | Q535 | 1802 | 1885 | Europa | Besançon, Doubs; France, Belgium, United Kingdom | man | konst: playwright, novelist, draftsperson | A: poäng 279 | 269/10 | ja |  |
| 37 | Voltaire | Q9068 | 1694 | 1778 | Europa | Paris; France, Kingdom of France | man | idéer: philosopher, poet, historian | A: poäng 278 | 259/19 | ja |  |
| 38 | Pablo Picasso | Q5593 | 1881 | 1973 | Europa | Málaga; Spain, France | man | konst: painter, sculptor, printmaker | A: poäng 277 | 266/11 | ja |  |
| 39 | Michelangelo | Q5592 | 1475 | 1564 | Europa | Caprese Michelangelo; Republic of Florence | man | konst: sculptor, architectural drafter, painter | A: poäng 275 | 260/15 | ja |  |
| 40 | Immanuel Kant | Q9312 | 1724 | 1804 | Europa | Königsberg; Kingdom of Prussia | man | idéer: philosopher, anthropologist, physicist | A: poäng 275 | 257/18 | ja |  |
| 41 | Friedrich Nietzsche | Q9358 | 1844 | 1900 | Europa | Röcken; Kingdom of Prussia, Germany | man | idéer: philosopher, poet, writer | A: poäng 275 | 257/18 | ja |  |
| 42 | Johann Sebastian Bach | Q1339 | 1685 | 1750 | Europa | Eisenach; Duchy of Saxe-Eisenach, Holy Roman Empire, Germany | man | konst: composer, organist, harpsichordist | A: poäng 273 | 259/14 | ja |  |
| 43 | Sigmund Freud | Q9215 | 1856 | 1939 | Europa | Příbor; Austrian Empire, Cisleithania, Austria, Nazi Germany | man | vetenskap: psychoanalyst, neurologist, essayist | A: poäng 272 | 254/18 | ja |  |
| 44 | Fjodor Dostojevskij | Q991 | 1821 | 1881 | Europa | Mariinsky Hospital for the Poor, Moscow; Russia, Russian Empire | man | konst: translator, poet, novelist | A: poäng 271 | 258/13 | ja |  |
| 45 | Elizabeth II av Storbritannien | Q9682 | 1926 | 2022 | Europa | 17 Bruton Street, London; United Kingdom | kvinna | politik: monarch, auto mechanic, truck driver | A: poäng 270 | 256/14 | ja |  |
| 46 | Martin Luther King | Q8027 | 1929 | 1968 | Amerika | Atlanta; United States | man | idéer: pastor, preacher, civil rights advocate | A: poäng 269 | 254/15 | ja |  |
| 47 | Thomas Edison | Q8743 | 1847 | 1931 | Amerika | Milan; United States | man | vetenskap: engineer, inventor, entrepreneur | A: poäng 268 | 257/11 | ja |  |
| 48 | Mustafa Kemal Atatürk | Q5152 | 1881 | 1938 | Europa | Thessaloniki; Turkey, Ottoman Empire | man | politik: politician, statesperson, writer | A: poäng 268 | 253/15 | ja |  |
| 49 | Mark Twain | Q7245 | 1835 | 1910 | Amerika | Florida; United States | man | konst: journalist, novelist, autobiographer | A: poäng 266 | 253/13 | ja |  |
| 50 | John F. Kennedy | Q9696 | 1917 | 1963 | Amerika | John Fitzgerald Kennedy National Historic Site; United States | man | politik: politician, journalist, statesperson | A: poäng 266 | 252/14 | ja |  |
| 51 | Charles Dickens | Q5686 | 1812 | 1870 | Europa | Landport, Portsmouth; United Kingdom of Great Britain and Ireland, United Kingdom | man | konst: writer, novelist, journalist | A: poäng 266 | 251/15 | ja |  |
| 52 | Vergilius | Q1398 | −69 (70 f.Kr.) | −18 (19 f.Kr.) | Europa | Andes, Mantua; Ancient Rome | man | konst: poet, writer | A: poäng 266 | 248/18 | ja |  |
| 53 | Miguel de Cervantes | Q5682 | 1547 | 1616 | Europa | Alcalá de Henares; Crown of Castile | man | konst: novelist, playwright, poet | A: poäng 265 | 251/14 | ja |  |
| 54 | Augustus | Q1405 | −62 (63 f.Kr.) | 14 | Europa | Rome; Ancient Rome | man | politik: politician, military personnel, ruler | A: poäng 265 | 248/17 | ja |  |
| 55 | Marie Curie | Q7186 | 1867 | 1934 | Europa | Warsaw; Russian Empire, France | kvinna | vetenskap: physicist, chemist, university teacher | A: poäng 264 | 252/12 | ja |  |
| 56 | Arkimedes | Q8739 | −286 (287 f.Kr.) | −211 (212 f.Kr.) | Europa | Syracuse; Syracuse | man | vetenskap: mathematician, physicist, astronomer | A: poäng 264 | 247/17 | ja | Wikidata har flera födelseår (astr.): -286, -285, -284; Wikidata har flera dödsår (astr.): -211, -210 |
| 57 | Franklin D. Roosevelt | Q8007 | 1882 | 1945 | Amerika | Home of Franklin D. Roosevelt National Historic Si; United States | man | politik: lawyer, statesperson, golfer | A: poäng 263 | 250/13 | ja |  |
| 58 | Rabindranath Tagore | Q7241 | 1861 | 1941 | Asien | Kolkata; British Raj | man | konst: painter, poet, composer | A: poäng 262 | 250/12 | ja |  |
| 59 | H.C. Andersen | Q5673 | 1805 | 1875 | Europa | Odense; Kingdom of Denmark | man | konst: poet, novelist, children's writer | A: poäng 260 | 246/14 | ja |  |
| 60 | Aleksandr Pusjkin | Q7200 | 1799 | 1837 | Europa | Moscow; Russian Empire | man | konst: poet, playwright, literary critic | A: poäng 260 | 245/15 | ja |  |

### B. Regional väg in (högst poäng per kulturkrets bland dem under tröskeln), 29 personer

| Nr | Namn (Wikidata sv/en) | Wikidata | Född (astr. år) | Död (astr. år) | Världsdel (födelseort enl. kandidatlistan) | Födelseort; land/område (Wikidata P19; P27) | Kön (P21) | Fält: yrken (P106, engelska) | Väg in | Språkv./uppslagsverk | Bild (P18) | Anmärkning |
|---:|---|---|---|---|---|---|---|---|---|---|---|---|
| 61 | Kleopatra VII av Egypten | Q635 | −68 (69 f.Kr.) | −29 (30 f.Kr.) | Afrika | Alexandria; Ptolemaic Kingdom | kvinna | politik: sovereign, monarch | B: Egypten (faraonisk/ptolemaisk), nr 1 av 2 (poäng 188) | 175/13 | ja |  |
| 62 | Tutankhamon | Q12154 | −1342 (1343 f.Kr.) | −1323 (1324 f.Kr.) | Afrika | Amarna; Ancient Egypt | man | politik: ruler | B: Egypten (faraonisk/ptolemaisk), nr 2 av 2 (poäng 124) | 114/10 | ja |  |
| 63 | Kwame Nkrumah | Q8620 | 1909 | 1972 | Afrika | Nkroful; Gold Coast Colony, Ghana | man | politik: politician, writer, diplomat | B: Afrika söder om Sahara, nr 1 av 3 (poäng 175) | 161/14 | ja |  |
| 64 | Nadine Gordimer | Q47619 | 1923 | 2014 | Afrika | Springs; South Africa | kvinna | konst: poet, writer, novelist | B: Afrika söder om Sahara, nr 2 av 3 (poäng 141) | 129/12 | ja |  |
| 65 | Desmond Tutu | Q43033 | 1931 | 2021 | Afrika | Munsieville, Klerksdorp; South Africa | man | religion: Anglican priest, human rights defender, non-fiction writer | B: Afrika söder om Sahara, nr 3 av 3 (poäng 129) | 121/8 | ja |  |
| 66 | Naguib Mahfouz | Q7176 | 1911 | 2006 | Afrika | Al-Jamāliyah; Khedivate of Egypt, Sultanate of Egypt, Kingdom of Egypt, Re | man | konst: novelist, screenwriter, playwright | B: Arabisk-islamisk värld, nr 1 av 3 (poäng 183) | 174/9 | ja |  |
| 67 | Ibn Khaldun | Q9294 | 1332 | 1406 | Afrika | Tunis; – | man | idéer: anthropologist, historian, judge | B: Arabisk-islamisk värld, nr 2 av 3 (poäng 182) | 169/13 | ja |  |
| 68 | Ibn Battuta | Q7331 | 1304 | 1368 | Afrika | Tangier; – | man | idéer: explorer, geographer, writer | B: Arabisk-islamisk värld, nr 3 av 3 (poäng 182) | 168/14 | ja | Wikidata har flera dödsår (astr.): 1368, 1369, 1377, 1378 |
| 69 | Avicenna | Q8011 | 980 | 1037 | Asien | Afshona; – | man | vetenskap: philosopher, poet, astronomer | B: Iransk kulturkrets, nr 1 av 3 (poäng 217) | 195/22 | ja |  |
| 70 | Omar Khayyam | Q35900 | 1048 | 1131 | Asien | Nishapur, Hira; Seljuk Empire | man | konst: mathematician, astronomer, poet | B: Iransk kulturkrets, nr 2 av 3 (poäng 183) | 169/14 | ja |  |
| 71 | Muhammad ibn Musa al-Khwarizmi | Q9038 | 780 | 850 | Asien | Khwarazm; – | man | vetenskap: mathematician, astronomer, geographer | B: Iransk kulturkrets, nr 3 av 3 (poäng 179) | 167/12 | ja | Wikidata har flera födelseår (astr.): 750, 780; Wikidata har flera dödsår (astr.): 846, 850 |
| 72 | Djingis khan | Q720 | 1162 | 1227 | Asien | Delüün Boldog; Mongol Empire | man | politik: military leader, traditional leader or chief, monarch | B: Stäpp och Centralasien (mongoliskt-turkiskt), nr 1 av 2 (poäng 227) | 212/15 | ja |  |
| 73 | Timur Lenk | Q8462 | 1336 | 1405 | Asien | Shahrisabz; – | man | politik: warrior, Conqueror | B: Stäpp och Centralasien (mongoliskt-turkiskt), nr 2 av 2 (poäng 178) | 163/15 | ja |  |
| 74 | Süleyman I | Q8474 | 1494 | 1566 | Asien | Trabzon; Ottoman Empire | man | politik: ruler, legislator, military leader | B: Osmansk-turkisk, nr 1 av 1 (poäng 164) | 154/10 | ja |  |
| 75 | Hammurabi | Q36359 | −1809 (1810 f.Kr.) | −1749 (1750 f.Kr.) | Asien | Babylonia, Old Babylonian Empire; Babylonia | man | politik: king, monarch, leader | B: Mesopotamien, nr 1 av 1 (poäng 137) | 126/11 | ja |  |
| 76 | Jawaharlal Nehru | Q1047 | 1889 | 1964 | Asien | Prayagraj; British Raj, India, Dominion of India | man | politik: writer, politician, autobiographer | B: Sydasien, nr 1 av 3 (poäng 207) | 196/11 | ja |  |
| 77 | Ashoka | Q8589 | −303 (304 f.Kr.) | −231 (232 f.Kr.) | Asien | Patna; Maurya empire | man | politik: politician, emperor, Buddhist monk | B: Sydasien, nr 2 av 3 (poäng 192) | 180/12 | ja |  |
| 78 | Indira Gandhi | Q1149 | 1917 | 1984 | Asien | Prayagraj; India, British Raj, Dominion of India | kvinna | politik: politician, writer | B: Sydasien, nr 3 av 3 (poäng 188) | 175/13 | ja |  |
| 79 | Mao Zedong | Q5816 | 1893 | 1976 | Asien | Shaoshan; Qing dynasty, Republic of China, Chinese Soviet Republic, Pe | man | politik: politician, poet, writer | B: Kina, nr 1 av 3 (poäng 250) | 236/14 | ja |  |
| 80 | Lao Zi | Q9333 | ~−578 (579 f.Kr.) | ~−499 (500 f.Kr.) | Asien | Chu, Zhoukou; Zhou dynasty | man | idéer: philosopher, archivist, writer | B: Kina, nr 2 av 3 (poäng 231) | 218/13 | ja | födelse: precision 7 (osäkert); Wikidata har flera födelseår (astr.): -603, -578, -570; döds: precision 6 (osäkert) |
| 81 | Qin Shi Huangdi | Q7192 | −258 (259 f.Kr.) | −209 (210 f.Kr.) | Asien | Handan; Qin dynasty, Qin | man | politik: politician, emperor, ruler | B: Kina, nr 3 av 3 (poäng 211) | 200/11 | ja |  |
| 82 | Basho | Q5676 | 1644 | 1694 | Asien | Bashō's birth house; Japan | man | konst: poet, painter | B: Japan, nr 1 av 2 (poäng 215) | 203/12 | ja |  |
| 83 | Akira Kurosawa | Q8006 | 1910 | 1998 | Asien | Ōi, Tokyo; Empire of Japan, Japan | man | konst: film director, film producer, screenwriter | B: Japan, nr 2 av 2 (poäng 191) | 178/13 | ja |  |
| 84 | Ho Chi Minh | Q36014 | 1890 | 1969 | Asien | Kim Liên; North Vietnam, French Indochina | man | politik: writer, poet, politician | B: Sydöstasien, nr 1 av 2 (poäng 167) | 153/14 | ja |  |
| 85 | Sukarno | Q76127 | 1901 | 1970 | Asien | Surabaya; Indonesia, Dutch East Indies | man | politik: politician, art collector | B: Sydöstasien, nr 2 av 2 (poäng 140) | 130/10 | ja |  |
| 86 | Che Guevara | Q5809 | 1928 | 1967 | Amerika | Rosario; Cuba, Argentina | man | politik: politician, physician, poet | B: Latinamerika, nr 1 av 3 (poäng 241) | 227/14 | ja |  |
| 87 | Gabriel García Márquez | Q5878 | 1927 | 2014 | Amerika | Aracataca; Colombia | man | konst: novelist, short story writer, journalist | B: Latinamerika, nr 2 av 3 (poäng 222) | 210/12 | ja |  |
| 88 | Fidel Castro | Q11256 | 1926 | 2016 | Amerika | Birán; Cuba | man | politik: politician, lawyer, partisan | B: Latinamerika, nr 3 av 3 (poäng 221) | 209/12 | ja |  |
| 89 | Ernest Rutherford | Q9123 | 1871 | 1937 | Oceanien | Nelson, Spring Grove, Brightwater; New Zealand | man | vetenskap: nuclear physicist, chemist, physicist | B: Oceanien, nr 1 av 1 (poäng 189) | 175/14 | ja |  |

### K. Kontrollrunden: förslag på tillägg, 11 personer (DasKrokodil godkänner eller stryker rad för rad)

| Nr | Namn (Wikidata sv/en) | Wikidata | Född (astr. år) | Död (astr. år) | Världsdel (födelseort enl. kandidatlistan) | Födelseort; land/område (Wikidata P19; P27) | Kön (P21) | Fält: yrken (P106, engelska) | Väg in | Språkv./uppslagsverk | Bild (P18) | Anmärkning |
|---:|---|---|---|---|---|---|---|---|---|---|---|---|
| 90 | Margaret Thatcher | Q7416 | 1925 | 2013 | Europa | Grantham, 2, 4 And 6, North Parade; United Kingdom | kvinna | politik: politician, chemist, autobiographer | K: kvinna, 0,8–1,0 × tröskeln (poäng 222) | 211/11 | ja |  |
| 91 | Jane Austen | Q36322 | 1775 | 1817 | Europa | Steventon, Steventon; United Kingdom of Great Britain and Ireland | kvinna | konst: writer, short story writer, novelist | K: kvinna, 0,8–1,0 × tröskeln (poäng 218) | 206/12 | ja |  |
| 92 | Frida Kahlo | Q5588 | 1907 | 1954 | Amerika | Mexico City, Coyoacán; Mexico | kvinna | konst: painter, artist | K: kvinna, 0,8–1,0 × tröskeln (poäng 214) | 201/13 | ja |  |
| 93 | Moder Teresa | Q30547 | 1910 | 1997 | Europa | Skopje; Albania, India, Ottoman Empire, Dominion of India, United St | kvinna | religion: religious sister, missionary, nun | K: kvinna, 0,8–1,0 × tröskeln (poäng 214) | 201/13 | ja |  |
| 94 | Jeanne d’Arc | Q7226 | 1412 | 1431 | Europa | Domrémy-la-Pucelle; Kingdom of France | kvinna | religion: military personnel, religious leader | K: kvinna, 0,8–1,0 × tröskeln (poäng 214) | 199/15 | ja |  |
| 95 | Agatha Christie | Q35064 | 1890 | 1976 | Europa | Torquay, Ashfield; United Kingdom, United Kingdom of Great Britain and Ireland | kvinna | konst: writer, novelist, screenwriter | K: kvinna, 0,8–1,0 × tröskeln (poäng 212) | 200/12 | ja |  |
| 96 | Rosa Luxemburg | Q7231 | 1871 | 1919 | Europa | Zamość; Germany, Russian Empire, Poland, Switzerland | kvinna | politik: politician, philosopher, revolutionary | K: kvinna, 0,8–1,0 × tröskeln (poäng 209) | 195/14 | ja | Wikidata har flera födelseår (astr.): 1870, 1871 |
| 97 | Elisabet I av England | Q7207 | 1533 | 1603 | Europa | Greenwich Palace; Kingdom of England | kvinna | politik: queen | K: kvinna, 0,8–1,0 × tröskeln (poäng 209) | 194/15 | ja |  |
| 98 | Aisha | Q4730963 | 614 | 678 | Asien | Mecca; Rashidun Caliphate, Umayyad Caliphate | kvinna | religion: poet | K: toppkvinna i Arabisk-islamisk värld (poäng 120) | 108/12 | ja | Wikidata har flera födelseår (astr.): 604, 605, 610, 614, 617; Wikidata har flera dödsår (astr.): 677, 678 |
| 99 | Änkekejsarinnan Cixi | Q47842 | 1835 | 1908 | Asien | Beijing; Qing dynasty | kvinna | politik: politician, queen regnant, painter | K: toppkvinna i Kina (poäng 113) | 102/11 | ja |  |
| 100 | Murasaki Shikibu | Q81731 | ~970 | ~1100 | Asien | Heian-kyō; Japan | kvinna | konst: lady-in-waiting, novelist, poet | K: toppkvinna i Japan (poäng 173) | 163/10 | ja | födelse: precision 8 (osäkert); Wikidata har flera födelseår (astr.): 970, 972, 973, 974, 975, 978; döds: precision 7 (osäkert); Wikidata har flera dödsår (astr.): 1014, 1016, 1019, 1031, 1100 |

## Fördelning (information, styr inte urvalet)

| Världsdel (födelseort) | Förslaget A | A+B | A+B+K |
|---|---:|---:|---:|
| Europa | 44 | 44 | 51 |
| Asien | 7 | 24 | 27 |
| Afrika | 1 | 9 | 9 |
| Amerika | 8 | 11 | 12 |
| Oceanien | 0 | 1 | 1 |
| (saknas i kandidatlistan) | 0 | 0 | 0 |
| **Summa** | 60 | 89 | 100 |

| Kön | Förslaget A | A+B | A+B+K |
|---|---:|---:|---:|
| man | 58 | 84 | 84 |
| kvinna | 2 | 5 | 16 |
| **Summa** | 60 | 89 | 100 |

| Födelseperiod | Förslaget A | A+B | A+B+K |
|---|---:|---:|---:|
| antiken (till 500) | 11 | 17 | 17 |
| medeltid (501–1500) | 5 | 13 | 16 |
| tidigmodern (1501–1799) | 14 | 15 | 17 |
| 1800-tal | 25 | 29 | 32 |
| 1900-tal | 5 | 15 | 18 |
| **Summa** | 60 | 89 | 100 |

| Fält (agentens bedömning) | Förslaget A | A+B | A+B+K |
|---|---:|---:|---:|
| politik | 17 | 33 | 37 |
| vetenskap | 8 | 11 | 11 |
| konst | 21 | 27 | 31 |
| religion | 4 | 5 | 8 |
| idéer | 10 | 13 | 13 |
| annat | 0 | 0 | 0 |
| **Summa** | 60 | 89 | 100 |

Kandidatlistan (#2584, personer med minst 50 språkversioner, 11 288 poster) har Europa 54 %, Amerika 27 %, Asien 15 %, Afrika 4 % och Oceanien 1 % av dem med plats, och 18 % kvinnor.

## Öppen rapport: slagsidan mot Europa och män

1. **Mot män är slagsidan stor och steg A förstärker den.** Tröskeln på språkversioner ger 58 män av 60. Kvinnorna i A är Marie Curie och Elizabeth II. Av de 67 poster som har minst 250 poäng (2 är kvinnor) är det alltså Wikipedias egen slagsida som slår igenom: kvinnor med lika stor betydelse har färre språkversioner. Det är inte en slutsats om historien.
2. **Mot Europa är slagsidan störst i A och minskar bara tack vare B.** Europa är 73 % av A men 49 % av A+B. Utan regionala vägen hade Afrika haft en person (Mandela) och Oceanien ingen. B har alltså tillfört 29 personer utanför Europa, men det är min indelning i kulturkretsar som avgör hur många.
3. **Födelseort är inte verksamhetsort.** Flera har en födelseort i en världsdel och Wikidata anger ett annat land eller område som medborgarskap (P27): Atatürk (född i Thessaloniki, P27 Turkiet och Osmanska riket, räknas som Europa), Marie Curie (född i Warszawa, P27 Ryska riket och Frankrike), Mother Teresa (född i Skopje, P27 bland annat Albanien och Indien), Stalin (född i Gori, räknas som Asien). Verksamhetsorten är inte undersökt för någon. I datamodellen är `location` verksamhetsorten, så statistiken per världsdel bör i bygget räknas på den, inte på födelseorten.
4. **Amerika och 1900-talet.** Kandidatlistan har många amerikaner födda på 1900-talet. Tröskeln släpper in 8 amerikaner (främst politiker och författare) men bara fem personer födda 1900 eller senare. Amerika före 1800 representeras bara av Washington. **Urfolk i Amerika och Oceanien saknas helt i urvalet**, liksom Korea. Bland de kandidater jag gick igenom fanns ingen sådan person med så många språkversioner, så det går inte att lösa med den här mätmetoden. Afrika före 1900-talet är bara Kleopatra, Tutankhamon, Ibn Khaldun och Ibn Battuta; ingen från Afrika söder om Sahara före 1900-talet är med. Det är ett resultat om Wikipedia, inte om historien (som #2584 också konstaterade).
5. **Politik väger tungt.** 37 % av de 100 är politik. Det beror på att statsmän, kejsare och revolutionärer har många språkversioner, och på att regionala vägen mest hittar härskare. Vetenskap är bara 11 %.
6. **Mätmetoden gynnar det som är känt i väst.** Enligt kandidatrapporten (#2584) lutar språkversioner mot Europa och USA. Jag har inte undersökt om uppslagsverksmåttet (Britannica, Treccani, Larousse med flera) har samma lutning. De regionala uppslagsverken som beslutet nämner (Encyclopaedia Iranica, Dictionary of African Biography) finns inte som identifierare på någon person i min pool, så de har ingen effekt på poängen.
7. **Fältindelningen avgör vem som är med.** Populärmusik och film räknas av mig som "annat", inte konst. Det är en avgörande bedömning, se Gränsfall nedan.

### Känslighet för tröskeln (avlidna i de fem fälten, min pool)

| Tröskel (poäng) | Antal personer i A | varav kvinnor |
|---:|---:|---:|
| 300 | 18 | 0 |
| 280 | 35 | 0 |
| 270 | 45 | 1 |
| 260 | 60 | 2 |
| 250 | 67 | 2 |
| 240 | 70 | 2 |

Provurval kring tröskeln, 10 strax över och 10 strax under, för DasKrokodils fastställande av tröskel (beslut 7):

| Namn | Wikidata | Fält | Språkv. | Uppslagsv. | Poäng |
|---|---|---|---:|---:|---:|
| Charles Dickens | Q5686 | konst | 251 | 15 | 266 |
| Vergilius | Q1398 | konst | 248 | 18 | 266 |
| Miguel de Cervantes | Q5682 | konst | 251 | 14 | 265 |
| Augustus | Q1405 | politik | 248 | 17 | 265 |
| Marie Curie | Q7186 | vetenskap | 252 | 12 | 264 |
| Arkimedes | Q8739 | vetenskap | 247 | 17 | 264 |
| Franklin D. Roosevelt | Q8007 | politik | 250 | 13 | 263 |
| Rabindranath Tagore | Q7241 | konst | 250 | 12 | 262 |
| H.C. Andersen | Q5673 | konst | 246 | 14 | 260 |
| Aleksandr Pusjkin | Q7200 | konst | 245 | 15 | 260 |
| **– tröskel 260 –** | | | | | |
| Salvador Dalí | Q5577 | konst | 248 | 11 | 259 |
| Franz Kafka | Q905 | konst | 242 | 13 | 255 |
| Anton Tjechov | Q5685 | konst | 240 | 12 | 252 |
| Franciskus | Q450675 | religion | 240 | 12 | 252 |
| Augustinus | Q8018 | religion | 229 | 22 | 251 |
| Jean-Jacques Rousseau | Q6527 | idéer | 237 | 14 | 251 |
| Mao Zedong | Q5816 | politik | 236 | 14 | 250 |
| Niccolò Machiavelli | Q1399 | idéer | 231 | 17 | 248 |
| Che Guevara | Q5809 | politik | 227 | 14 | 241 |
| Adam Smith | Q9381 | vetenskap | 227 | 13 | 240 |

## Gränsfall utanför de fem fälten (inte med i tabellen)

> **Uppdatering 2026-12-09:** DasKrokodil har beslutat att **upptäcktsresande tas med** som sjätte fält ("upptäckt och resor"), alltså Columbus (262, klarar tröskeln), Marco Polo och övriga enligt den fullständiga poängkörningen i #3108. Populärmusik och film (Michael Jackson, Marilyn Monroe, Elvis Presley, Walt Disney) lämnas fortfarande. Se [beslutet](../../beslut/2026-12-09-personer-urval-godkant-161.md).

Dessa är avlidna, har högt poäng men ligger enligt min bedömning utanför politik, vetenskap, konst, religion och idéer (främst populärkultur, näringsliv och upptäcktsresor). Poängen är beräknad på samma sätt.

| Namn | Wikidata | Yrken (P106) | Poäng |
|---|---|---|---:|
| Michael Jackson | Q2831 | songwriter, musician, dancer | 342 |
| Christofer Columbus | Q7322 | explorer, seafarer, traveler | 262 |
| Marilyn Monroe | Q4616 | film actor, film producer, singer | 261 |
| Steve Jobs | Q19837 | entrepreneur, inventor, designer | 244 |
| Neil Armstrong | Q1615 | United States Naval Aviator, test pilot, university teacher | 235 |
| Walt Disney | Q8704 | film director, film producer, animator | 231 |
| Elvis Presley | Q303 | film actor, singer, composer | 230 |
| Marco Polo | Q6101 | merchant, diplomat, ambassador | 229 |

Michael Jackson (342) och Marilyn Monroe (261) skulle klara tröskeln om populärmusik och film räknas som konst. Då blir antalet över 100 om inget annat ändras, och tröskeln måste höjas eller något tas bort. Se fråga 2.

## Begränsningar och avvikelser (öppet)

- **Poolen är 370 av 3 000 kandidater.** Wikidatas SPARQL-tjänst gav 429 (en förfrågan per minut, väntetid 1 000 sekunder) och API:et strypte också, så jag har inte kunnat köra poängen över alla 3 000. Jag gick i stället igenom kandidatlistans alla namn (Wikidata-etiketter och beskrivningar, hämtade för alla 3 000) och hämtade **alla kandidater med minst 236 språkversioner** (det som krävs för att nå tröskeln, eftersom uppslagsverkspoängen i min pool är högst 24), samt andra med minst 185 språkversioner som kunde vara aktuella och de regionalt viktigaste under det. Tröskeln i A bör därför vara fullständigt täckt (om min genomgång av namnen var rätt), men B och K är bara fyllda med dem jag hämtade: en person som borde klara B-vägen kan saknas om hen har färre språkversioner och inte hamnade i min pool. Kulturkretsarna i B är bara fyllda med dem jag hämtade. **Rekommendation:** kör poängskriptet över alla 3 000 hemifrån eller i en Actions-körning efter godkännandet, innan #2644 skriver något.
- **Uppslagsverken är inte öppnade.** Beslutet kräver att regionala vägen har egen artikel i minst två öppnade, oberoende uppslagsverk. Jag har bara läst identifierarna i Wikidata. Av ett stickprov på fyra webbadresser gick Encyclopaedia Iranica, Store norske leksikon och Treccani att öppna (HTTP 200), men Encyclopaedia Britannica gav 403 från molnet. Alla B- och K-personer behöver därför kontrolleras per uppslagsverk i #2644, och en person utan två öppnade uppslagsverk ska inte bli `two-sources`.
- **Fält och kulturkrets är min bedömning**, inte Wikidata. Yrkena i tabellen är Wikidatas P106 på engelska i den ordning posten har dem (de första tre), vilket ibland ger udda följder (till exempel Elizabeth II: "monarch, auto mechanic, truck driver"); fältet är därför min sammanfattning, yrkena är Wikidatas ord.
- **Motsägelser i Wikidata** står i kolumnen Anmärkning, till exempel Jesus (födelse- och dödsår anges olika), Buddha, Laozi, Muhammad. Där Wikidata har flera värden har jag tagit det med högst precision och skrivit ut de övriga; det är inget källkritiskt avgörande. Osäkra år ska i datan få `edtf` med `~` och en `note` enligt regel 4.
- **Kön** är Wikidatas P21 och är inte kontrollerat mot annan källa.
- Wikidatas etikett på svenska saknas för några; då är engelska eller flerspråkig etikett använd.

## Frågor till DasKrokodil (med min rekommendation)

1. **Vilken tröskel?** Jag föreslår **260 poäng** (60 personer, provurvalet ovan). Högre (till exempel 280, 35 personer) ger en kortare lista (vid 280 utan någon kvinna). Lägre (250, 67) ger fler. *Rekommendation: 260.*
2. **Räknas populärmusik och film som konst?** Michael Jackson och Marilyn Monroe klarar tröskeln om svaret är ja. *Rekommendation: nej i första omgången (de är underhållning och tar plats från de tunna delarna), men ta det som ett eget beslut.* Gäller även Elvis Presley och Walt Disney, som ligger under tröskeln.
3. **Är kontrollrundan K godkänd?** 11 kvinnor (de 8 som precis missade tröskeln och de 3 toppkvinnorna i kretsar utan kvinna: Aisha, Cixi och Murasaki Shikibu). Utan dem är 89 personer och 5 kvinnor. *Rekommendation: godkänn de 8 som precis missade (de klarar samma mått, bara 8 till 20 % under tröskeln); godkänn de 3 toppkvinnorna om du vill ha kvinnor i dessa kretsar, annars stryk dem.*
4. **Antal per kulturkrets (steg B).** Är det rimligt med 3, 2 och 1 per krets? Det är den mest godtyckliga delen. *Rekommendation: behåll, men granska kretsarna (särskilt att Sydöstasien, Stäpp och Centralasien och Osmansk-turkisk är små).*
5. **Omstridda politiska ledare** (Hitler, Stalin, Lenin, Mao, Genghis Khan, Timur, Qin Shi Huang) och religiösa grundare vars liv är osäkra (Jesus, Buddha, Laozi): ta med eller inte? Beslutet säger att ingen tas bort av regionala skäl. *Rekommendation: ta med dem i urvalet (de har hög poäng och beslutet tar inte bort någon av regionala skäl), skriv dem neutralt med källa, och märk osäkra år med `~`.*
6. **Upptäcktsresande** (Columbus 262, Marco Polo, Magellan, Cook, da Gama) ligger utanför de fem fälten. *Rekommendation: lämna dem i första omgången; ett sjätte fält ("upptäcktsresor") kräver DasKrokodils ok för ändrad kategori och kan tas upp efteråt.*
7. **Världsdel enligt födelseort eller verksamhetsort?** *Rekommendation: verksamhetsort (`location`), som datamodellen redan säger.*
8. **Poängskriptet över alla 3 000** (se Begränsningar): *rekommendation: kör det hemifrån eller i Actions efter ditt ja, och låt #2644 byggas på den körningen, inte på min pool.*
9. **Kärnlistan på 30–40 namn** (beslut 8). *Rekommendation: ta den ur A och B tillsammans efter godkännandet och blanda fält och världsdelar; bara de 36 högsta på poäng skulle vara 72 % europeiska.*

## Bilaga 1: öppnade källor och metod

- Wikidata (CC0), öppnad 2026-12-09 via `wbgetentities` (`props=claims|sitelinks|labels`) för 370 poster, och för etiketter på yrken, platser, länder, kön och uppslagsverksidentifierare (1 799 identifierare). Användaragent: `Historia-globen (https://github.com/DasKrokodil/historia-globen)`. Wikidatas SPARQL-tjänst nåddes inte (429).
- `data/utkast/teman/personer.json` (kandidatlistan, #2584) för världsdel och födelseort-koordinat; `docs/granskningar/2026-12-01-kandidatlistor-teman.md`.
- Stickprov på tillgänglighet (HTTP-status, ingen text läst): Encyclopaedia Iranica 200, Store norske leksikon 200, Treccani 200, Encyclopaedia Britannica 403.
- Inga uppgifter hämtade ur minnet. Namn, år, kön, födelseort och yrken är Wikidatas. Fält, kulturkrets och gränsfall är min bedömning och är märkta så.

## Bilaga 2: uppslagsverksfamiljer som räknats (Wikidata-egenskap)

Britannica (P1417); Treccani (P3365, P4223, P1986, P7620); Larousse (P6058); Universalis (P3219); Brockhaus (P5019); SNL/NBL (Norge) (P4342, P5080, P12721); Gran Enciclopedia Catalana (P12385, P1296); Bolsjaja rossijskaja entsiklopedija (P2924, P11514); PWN (Polen) (P7305); Cihai (P13078); Encyclopedia of China (P14541, P9545, P10565); Naver (P7506); Daum (P5184); Encyclopedia of Korean Culture (P9475); TDV Islam Ansiklopedisi (P7314); Encyclopaedia of Islam (Brill) (P9862, P9878, P9879, P12916); Encyclopaedia Islamica (P11926); Oxford Encyclopedia of the Islamic World (P12631, P12628, P12637); ODNB (P1415); American National Biography (P4823); Australian Dictionary of Biography (P1907); Dictionary of NZ Biography (P2745); Dictionary of Canadian Biography (P2753); Svenskt biografiskt lexikon (P3217); Dansk Biografisk Leksikon (P8341); Dictionary of Irish Biography (P6829); Kansallisbiografia (P2180); Hrvatski biografski leksikon (P8581); Polski Slownik Biograficzny (P8130); Catholic Encyclopedia (P3241); Jewish Encyclopedia (P8590, P3710, P1438); Stanford Encyclopedia of Philosophy (P3123); Internet Encyclopedia of Philosophy (P5088); MacTutor (P1563); World History Encyclopedia (P9000); Encyclopedia of Mathematics (P7554); Dictionary of African Christian Biography (P15061); Georgian Encyclopedia (P13691); Encyclopedia of Ukraine (P4613, P8935, P9070, P9765); Spanish Biographical Dictionary (P4459); Oesterr. Biographisches Lexikon (P6194); Biographie nationale de Belgique (P6234); Biografisch Portaal NL (P651, P7941); Encyclopaedia Beliana (P8669); Lithuanian Encyclopedia (P7666); Latvian Encyclopedia (P6870); Orthodox Encyclopedia (P5002); Encyclopedie berbere (P8472, P9198); Encyclopedia of African American History (P13956); Biography.com (P13947); Dictionary of Sydney (P3794); Thomas Jefferson Encyclopedia (P8630); Encyclopedia of Marxism (P13834); Encyclopedia of the Middle Ages (P12685, P12775); Dictionary of Late Antiquity (P13279); Arab Encyclopedia (P13750); Encyclopedia of Renaissance Philosophy (P9563); Encyclopedia of Medieval Philosophy (P10782); Biographical Encyclopedia of Astronomers (P9626); Encyclopedia of Jewish Women (P9430); Svenskt kvinnobiografiskt lexikon (P4963); Enciclopedia delle donne (P6488)

## Bilaga 3: Wikidata-revisioner som lästs (Q-id:revision)

Q302:None, Q692:None, Q352:None, Q868:None, Q937:None, Q9061:None, Q4604:None, Q762:None, Q859:None, Q935:None, Q9960:None, Q1394:None, Q9458:None, Q91:None, Q8023:None, Q517:None, Q1001:None, Q1048:None, Q855:None, Q7243:None, Q1035:None, Q5879:None, Q913:None, Q1067:None, Q307:None, Q9441:None, Q23:None, Q255:None, Q254:None, Q8409:None, Q9554:None, Q8016:None, Q5582:None, Q882:None, Q9191:None, Q535:None, Q9068:None, Q5593:None, Q5592:None, Q9312:None, Q9358:None, Q1339:None, Q9215:None, Q991:None, Q9682:None, Q8027:None, Q8743:None, Q5152:None, Q7245:None, Q9696:None, Q5686:None, Q1398:None, Q5682:None, Q1405:None, Q7186:None, Q8739:None, Q8007:None, Q7241:None, Q5673:None, Q7200:None, Q635:None, Q12154:None, Q8620:None, Q47619:None, Q43033:None, Q7176:None, Q9294:None, Q7331:None, Q8011:None, Q35900:None, Q9038:None, Q720:None, Q8462:None, Q8474:None, Q36359:None, Q1047:None, Q8589:None, Q1149:None, Q5816:None, Q9333:None, Q7192:None, Q5676:None, Q8006:None, Q36014:None, Q76127:None, Q5809:None, Q5878:None, Q11256:None, Q9123:None, Q7416:None, Q36322:None, Q5588:None, Q30547:None, Q7226:None, Q35064:None, Q7231:None, Q7207:None, Q4730963:None, Q47842:None, Q81731:None
