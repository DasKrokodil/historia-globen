# Asien under 1300- och 1400-talen: förslag på urval och källplan (#2880, uppföljning av #2782)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Gjord av Claude Code 2026-12-15 (#2880, del av #2782). Översikt, byggbatcher och nedladdning: [2026-12-15-tackning-urval-2880](../../forstudier/2026-12-15-tackning-urval-2880.md).

## Kort sammanfattning

- **24 kandidater** och **3 reserver**. Förslaget är **2 batcher**: batch 1 (nr 1–11, 11 st) har år och ort i den öppnade källan, batch 2 (nr 12–24, 13 st) har bara land eller region, ett omstritt år eller en bisats som enda belägg.
- **Sekel:** 14 från 1300–1399 och 10 från 1400–1499. **Delområden:** Sydostasien 7, Västasien 5, Östasien 6 (varav Kina 4, med Tibet), Sydasien 4, Centralasien 2. **Kaukasus och Sibirien har ingen kandidat** med öppnad daterad källa (Sibir står som reserv).
- **Kategorier:** 10 olika. Kultur 5, ekonomi 4, civilisationer 3, vetenskap 3, religion 3, hälsa 2, och en vardera av krig, upptäckter, människan och katastrofer. Bara ett krig (Lam Sơn 1418). **Tomma kategorier kvar:** natur, klimat och rymden.
- **Källor:** engelska Wikipedia som råtext (sekundärkälla, högst `source-checked`). 7 av 24 har en öppen oenighet, 4 är "först"-påståenden (David-vaserna, Ch'oe Musŏns krut, al-Kashis π, Sabuncuoğlus kirurgibok).
- **Dubbletter:** inga. **Regnmätaren 1441 (Sejong, Chang Yŏngsil) ströks** eftersom den redan ligger i det godkända urvalet för teknik och medicin (nr 7 i [urval-teknik-medicin-2](../issue-2663/urval-teknik-medicin-2.md)). Ibn Battutas besök på Sumatra 1345 är en egen händelse, men han nämns i temaurvalen som person.
- **Politiskt känsligt:** Ganden-klostret ligger i Tibet. Platsen skrivs "Tibet (Kina)" enligt mönstret i [beslutet 2026-12-04](../../beslut/2026-12-04-madeira-och-svensk-hallning.md) om den svenska regeringens hållning, om DasKrokodil vill.

## Utgångsläget (mätt 2026-12-15 på `main` d261a26)

Perioden har i dag **14 händelser 1300–1399 och 16 händelser 1400–1499** i Asien, mot 39 och 39 i Europa (Asien har 32 % av landytan, Europa 8 %). Av de 30 är 1 krig. Tabellerna räknar sekel som i `tools/tackning.py` (1300-talet = 1300–1399).

| Kategori | 1300–1399 | 1400–1499 | Summa |
|---|---:|---:|---:|
| natur | **0** | **0** | 0 |
| manniskan | **0** | 1 | 1 |
| civilisationer | 6 | 1 | 7 |
| religion | 1 | 3 | 4 |
| vetenskap | 1 | 1 | 2 |
| upptackter | **0** | 2 | 2 |
| krig | **0** | 1 | 1 |
| kultur | 2 | 5 | 7 |
| sport | 1 | 1 | 2 |
| ekonomi | **0** | 1 | 1 |
| halsa | 1 | **0** | 1 |
| klimat | 1 | **0** | 1 |
| katastrofer | 1 | **0** | 1 |
| rymden | **0** | **0** | 0 |
| **Summa** | **14** | **16** | **30** |

Världsdelar samma sekel (alla kategorier):

| Sekel | Europa | Asien | Afrika | Amerika | Oceanien |
|---|---:|---:|---:|---:|---:|
| 1200–1299 | 32 | 26 | 5 | 8 | 7 |
| 1300–1399 | 39 | 14 | 16 | 5 | 5 |
| 1400–1499 | 39 | 16 | 11 | 7 | 8 |
| 1500–1599 | 63 | 23 | 18 | 27 | 3 |

Befintliga händelser ligger i grova delområden så här (1300–1499): Östasien 10, Sydasien 5–6, Centralasien 5–6, Sydostasien 5, Västasien 4.

**Mål som rimligen gäller.** Riktlinjen #1269 klaras formellt (minst 12 händelser per sekel, minst 3 kategorier utöver krig), och rubriken i issuet ("8 respektive 7") är inaktuell efter de tidigare omgångarna. Luckan ligger nu i **kategorierna och delområdena**: noll i natur och rymden, nästan inget i ekonomi, hälsa, klimat och katastrofer, och Sydostasien, Västasien och Sydasien har några få händelser vardera. Rimligt mål: **ungefär hälften av Europas antal per sekel**. Hälften av Europas 39 är cirka 20 per sekel, och det nås redan med 6 respektive 4 nya. Urvalet ger 28 i 1300-talet och 26 i 1400-talet (ungefär två tredjedelar av Europas antal) och en första händelse i upptäckter, ekonomi och katastrofer där de var tomma. Nollorna i natur, klimat och rymden fylls inte av det här urvalet; de kräver en egen sökning.

## Hur tabellen ska läsas

- **År** står som i källan; vid bygget räknas de om till astronomiska år (efter vår tideräkning samma som kalenderåret). Intervall och sekelangivelser skrivs som spann.
- **Källa:** WP = engelska Wikipedia, artikeln länkad, öppnad 2026-12-15 som råtext. Citatet efter "WP:" bär årtalet.
- **Plats:** "platsen står inte i artikeln" betyder att källan inte anger platsen för själva händelsen; sådana ligger i batch 2.
- **Batch:** 1 = år och ort i öppnad källa, 2 = platsen eller en andra källa återstår.

## Kandidater

| Nr | Kandidat | Wikidata | Vad källan säger (år, plats) | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|---|:-:|
| 1 | Ibn Battuta besöker sultanatet Samudera Pasai på Sumatra | Q7331 | **1345**; Samudera Pasai, Aceh, norra Sumatra, Indonesien. WP: “In 1345, Ibn Battuta travelled to Samudra Pasai Sultanate” | [WP Ibn Battuta](https://en.wikipedia.org/wiki/Ibn_Battuta), [WP Samudera Pasai Sultanate](https://en.wikipedia.org/wiki/Samudera_Pasai_Sultanate) | Samma årtal står i artikeln Samudera Pasai Sultanate (andra artikeln öppnad). Ibn Battuta har redan andra händelser (resa 1325, Taghaza 1352) men inte denna asiatiska etapp. Källan är reseskildringen; Wikipedia återger den. | upptackter | 1 |
| 2 | David-vaserna, tidigaste daterade blåvita porslinet, 1351 | Q15929010 | **1351**; Xingyuan (i dag Wuyuan), Jiangxi, Kina. WP: “The date has been given as 1351 (11th year of the Zhizheng era), towards the end of the Yuan dynasty.” | [WP David Vases](https://en.wikipedia.org/wiki/David_Vases) | **Källorna skiljer sig:** Artikeln: det blåvita porslinet tillverkades sannolikt tidigare än 1351; vaserna är bara det tidigast daterade som var känt när de förvärvades. "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Prioritet: 'earliest-dated blue-and-white porcelains known at the time of their acquisition'. Infoboxen anger London (nuvarande plats), inte tillverkningsplatsen. Artikeln Jingdezhen porcelain ligger i annat urval (kulturpaketet.md) men denna händelse är en egen. | kultur | 1 |
| 3 | Kungariket Lan Xang grundas av Fa Ngum | Q853477 | **1353**; Muang Sua (Luang Prabang), Laos. WP: “The kingdom is conventionally dated from its foundation by Fa Ngum in 1353.” | [WP Lan Xang](https://en.wikipedia.org/wiki/Lan_Xang) | **Källorna skiljer sig:** Årtalet är 'conventionally dated'; artikeln bygger delvis på traditionella hovkrönikor. Ort: huvudstaden Luang Prabang (Muang Sua); artikeln säger 'In 1353 Fa Ngum was crowned'. Ayutthaya (1351) finns redan som egen händelse. | civilisationer | 1 |
| 4 | Firuz Shah Tughluq bygger palatskomplexet i Hisar | Q455442 | **1354**; Hisar, Haryana, Indien. WP: “He built the Firoz Shah Palace Complex at Hisar in 1354” | [WP Firuz Shah Tughlaq](https://en.wikipedia.org/wiki/Firuz_Shah_Tughlaq) | Årtalet 1354 gäller bara palatskomplexet. Samma mening nämner fem stora bevattningskanaler (inkl. Västra Yamunakanalen) utan årtal, så bevattningen kan inte dateras härifrån. Kategori kultur eller ekonomi beroende på vinkel. | ekonomi | 1 |
| 5 | Timur beställer mausoleet över Khoja Ahmed Yasawi | Q46069 | **1389**; Turkestan, Kazakstan. WP: “The structure was commissioned in 1389 by Timur” | [WP Mausoleum of Khoja Ahmed Yasawi](https://en.wikipedia.org/wiki/Mausoleum_of_Khoja_Ahmed_Yasawi) | Bygget stoppades när Timur dog 1405 (artikeln) och mausoleet gäller den sufiske poeten Yasawi (1093–1166). Skilt från Gur-e Amir och Bibi Khanym som redan finns. Koordinat omräknad från 43°17′52″N 68°16′15″E. | religion | 1 |
| 6 | Tsongkhapa grundar Ganden-klostret | Q932446 | **1409**; Dagzê, Lhasa, Tibet (Kina). WP: “Ganden Monastery was founded in 1409 by Je Tsongkhapa Lozang-dragpa, founder of the Gelug order.” | [WP Ganden Monastery](https://en.wikipedia.org/wiki/Ganden_Monastery) | Politiskt känsligt (Tibet). Räknas som Kina i kvoten. Klostret förstördes efter 1959 och byggdes delvis upp igen (artikeln). Koordinat omräknad från 29°45′28,8″N 91°28′30″E. | religion | 1 |
| 7 | Kejsarkanalen byggs om under Mingdynastin | Q31347 | **between 1411 and 1415**; Shandong, Kina (bl.a. Nanwang). WP: “The Grand Canal was renovated almost in its entirety between 1411 and 1415 during the Ming dynasty” | [WP Grand Canal (China)](https://en.wikipedia.org/wiki/Grand_Canal_%28China%29) | Kejsarkanalen finns redan som händelse 605 (kanalen fullbordas); denna gäller ombyggnaden 1411–1415 (Song Li, Bai Ying) och är en separat händelse men bör granskas mot dubblett. Huvudstaden flyttades till Peking 1403 (artikeln). | ekonomi | 1 |
| 8 | Lê Lợi inleder Lam Sơn-upproret mot Ming | Q1848807 | **1418–1427**; Lam Sơn, Thanh Hóa, Vietnam. WP: “In 1418, Lê Lợi raised an army in Lam Sơn, a rural mountainous area in today's Thanh Hóa province.” | [WP Lam Sơn uprising](https://en.wikipedia.org/wiki/Lam_S%C6%A1n_uprising) | Enda kriget i kandidatlistan; vietnamesiskt motstånd mot Mings annektering 1407. Slut: 'late 1427' (infobox 10 december 1427). Hồ-citadellet 1397 finns redan, men inte detta. | krig | 1 |
| 9 | Shin Sawbu blir regerande drottning i Pegu | Q3132850 | **early 1454**; Pegu (Bago), Myanmar. WP: “Shin Sawbu ascended the throne as queen in early 1454.” | [WP Shin Sawbu](https://en.wikipedia.org/wiki/Shin_Sawbu) | Kvinnoperspektiv: en av få regerande drottningar i fastlandets Sydostasien (artikeln). Regerade 1454–1471. | manniskan | 1 |
| 10 | Mahmud Gawans madrasa i Bidar färdigställs | Q2151490 | **1472**; Bidar, Karnataka, Indien. WP: “The complex stands at the centre of Bidar's old town, and was completed in 1472.” | [WP Mahmud Gawan](https://en.wikipedia.org/wiki/Mahmud_Gawan) | Skolbyggnad med bibliotek om 3 000 handskrifter (artikeln); persiska och mamlukiska drag. Kategori kultur eller vetenskap (utbildning). | kultur | 1 |
| 11 | Kalyani-inskrifterna om buddhismens reform ristas i Bago | Q5364445 | **between 1476 and 1479**; Bago (Pegu), Myanmar. WP: “are the stone inscriptions constructed by King Dhammazedi of Hanthawaddy Pegu between 1476 and 1479” | [WP Kalyani Inscriptions](https://en.wikipedia.org/wiki/Kalyani_Inscriptions) | Pali och mon på stentavlor; 'the most important sources on religious contacts between Burma and Sri Lanka' (artikeln). Delvis förstörda 1600-talet och 1757; texten finns på palmbladsmanuskript. | religion | 1 |
| 12 | Hormuz flyttar handelsplatsen till ön Jerun | Q2478280 | **1301**; Ön Jerun (Hormuz), Persiska viken, Iran. WP: “Instead, in 1301, the inhabitants, led by the king Baha ud-Din Ayaz and his wife Bibi Maryam, moved to the neighbouring island of Jerun.” | [WP Kingdom of Hormuz](https://en.wikipedia.org/wiki/Kingdom_of_Hormuz) | **Källorna skiljer sig:** Samma artikel nämner också 1300 för när köpmännen i Hormuz lämnade persiskt överhöghet och flyttade handelsplatsen till ön Hurmuz. Året är 1301 i en mening och 1300 i en annan i samma artikel. Infoboxens koordinat gäller kungariket/ön Hormuz, inte exakt flytten. Hormuz som handelshamn (ekonomi). | ekonomi | 2 |
| 13 | Jami' al-tawarikh, den första världshistorien, färdigställs | Q1262004 | **between 1306 and 1311**; Tabriz, Iran. WP: “This text was finally completed in sometime between 1306 and 1311.” | [WP Jami' al-tawarikh](https://en.wikipedia.org/wiki/Jami'_al-tawarikh) | **Källorna skiljer sig:** Verket är bara daterat till ett spann (1306–1311). Artikeln nämner också ett daterat Edinburgh-fragment 1306–1307 och Hazine 1653 från 1314. Persiskt och arabiskt verk av Rashid al-Din Hamadani i Ilkhanatet; artikeln kallar det 'the first world history' (citeras ej som prioritet här). Platsen gäller framställningen av handskriften, inte uttryckligen författandet. | kultur | 2 |
| 14 | Sjukhuset (Dar-es Sifa) i Amasya byggs | – | **1308**; Amasya, Turkiet. WP: “practiced medicine in Amasya Hospital, which was built in 1308” | [WP Sabuncuoğlu Şerafeddin](https://en.wikipedia.org/wiki/Sabuncuo%C4%9Flu_%C5%9Eerafeddin) | Uppgiften står som bisats i artikeln om läkaren; sjukhusets egen artikel (Amasya Bimarhane) gick inte att öppna (404). Behöver en andra källa på byggår och byggare. | halsa | 2 |
| 15 | Wang Zhen skriver jordbruksverket Nong Shu | Q15243274 | **1313**; Kina (Yuandynastin; plats ej angiven) (platsen står inte i artikeln för själva händelsen). WP: “is a Chinese agricultural treatise written by Wang Zhen in the year 1313” | [WP Nong Shu](https://en.wikipedia.org/wiki/Nong_Shu) | Artikeln anger bara året och att verket sammanställer jordbrukskunskap från norra och södra Kina; ingen ort. Vardagsliv/jordbruk. Bra om ort kan hämtas ur en andra källa. | vetenskap | 2 |
| 16 | Muhammad bin Tughluq ger ut myntmärken (tokenvaluta) | Q381830 | **1330**; Delhisultanatet, Indien (ort ej angiven) (platsen står inte i artikeln för själva händelsen). WP: “In 1330, after his failed expedition to Deogiri, he issued token currency” | [WP Muhammad bin Tughluq](https://en.wikipedia.org/wiki/Muhammad_bin_Tughluq) | Artikeln säger att systemet var inspirerat av kinesisk praxis och att det misslyckades (rubrik 'Failure of token currency'). Ingen ort för utgivningen; kan sättas till Delhi först om källa anger det. Datering via historikern Ishwari Prasad. | ekonomi | 2 |
| 17 | Bahmanisultanatet grundas i Deccan | Q374521 | **3 August 1347**; Daulatabad, Deccan, Indien. WP: “On 3 August 1347, during the rebellion by the Amirs of the Deccan, Ismail Mukh” | [WP Bahmani Kingdom](https://en.wikipedia.org/wiki/Bahmani_Kingdom), [WP Bahmani Sultanate](https://en.wikipedia.org/wiki/Bahmani_Sultanate) | Artikeln anger Daulatabad som revoltens plats; de senare huvudstäderna är Gulbarga och Bidar (1429). Välj ort med omsorg. 'Sultanate' omdirigeras till artikeln Bahmani Kingdom. | civilisationer | 2 |
| 18 | Prapanca skriver Nagarakretagama, hyllningsdikt till Majapahits kung | Q49335 | **1365**; Majapahit, Java, Indonesien (skrivplats ej angiven) (platsen står inte i artikeln för själva händelsen). WP: “kakawin poem written by a Buddhist cleric with the pen-name Prapañca in 1365” | [WP Nagarakretagama](https://en.wikipedia.org/wiki/Nagarakretagama) | Ursprunglig titel Desawarnana; diktat på fornjavanesiska. Artikeln anger inte var den skrevs (handskrifter hittades på Bali och Lombok, vilket inte är skrivplatsen). Platsen återstår. | kultur | 2 |
| 19 | Korea får sitt första statliga krutlaboratorium (Ch'oe Musŏn) | Q497083 | **1377**; Goryeo, Korea (ort ej angiven) (platsen står inte i artikeln för själva händelsen). WP: “establishing the official laboratory and factory for gunpowder in 1377” | [WP Ch'oe Musŏn](https://en.wikipedia.org/wiki/Ch'oe_Mus%C5%8Fn) | **Källorna skiljer sig:** Artikeln: Korea började tillverka krut själv 1374–1376; det officiella laboratoriet inrättades 1377. "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Prioritet i artikeln: 'first domestic production of gunpowder' 1374–1376, receptet fått av den kinesiske köpmannen Li Yuan. Ort saknas. Vapen och krig, men händelsen är teknik/vetenskap. | vetenskap | 2 |
| 20 | Poeten Hafez dör i Shiraz | Q6240 | **1390**; Shiraz, Iran (platsen står inte i artikeln för själva händelsen). WP: “According to an account by Jami, Hafez died in 1390.” | [WP Hafez](https://en.wikipedia.org/wiki/Hafez) | **Källorna skiljer sig:** Artikeln anger också att dödsåret är AH 791 (1389). Citatet för plats gäller gravplatsen, inte uttryckligen dödsorten. Födelseåret är också osäkert (1315, 1317 eller 1320). Persisk lyrik. | kultur | 2 |
| 21 | Sultanatet Sulu grundas av Sharif ul-Hashim | Q422065 | **November 17, 1405 or 1457**; Indanan, Buansa, Sulu, Filippinerna. WP: “The sultanate was founded either on November 17, 1405 or 1457” | [WP Sultanate of Sulu](https://en.wikipedia.org/wiki/Sultanate_of_Sulu) | **Källorna skiljer sig:** Artikeln anger två alternativa grundningsår: 1405 eller 1457 (inte ett tidsspann). ar_slut 1457 är det alternativa året, inte slutet på ett förlopp. Behöver bättre källa för att välja år; behandla som osäker. | civilisationer | 2 |
| 22 | al-Kashi räknar ut 2π med 16 decimaler | Q115466 | **1424**; Samarkand, Uzbekistan (ort för verket ej angiven) (platsen står inte i artikeln för själva händelsen). WP: “to 9 sexagesimal digits in 1424” | [WP Jamshid al-Kashi](https://en.wikipedia.org/wiki/Jamshid_al-Kashi) | "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Artikeln: 'the most accurate approximation ... to date' och '16 decimal places'; texten i filen saknar symbolen π (mallen borttagen), så citatet är kapat före den. Artikeln säger att hans bästa verk skrevs vid Ulugh Begs hov men inte att det var i Samarkand. Ulugh Begs observatorium (1420) finns redan. | vetenskap | 2 |
| 23 | Sabuncuoğlu skriver kirurgiboken Cerrahiyyetu'l-Haniyye | Q3307760 | **1465**; Amasya, Turkiet (platsen står inte i artikeln för själva händelsen). WP: “Sabuncuoğlu authored Imperial Surgery, the first illustrated Turkish-written medical textbook, in 1465 at the age of 80.” | [WP Sabuncuoğlu Şerafeddin](https://en.wikipedia.org/wiki/Sabuncuo%C4%9Flu_%C5%9Eerafeddin) | "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Prioritet i artikeln: 'the first illustrated Turkish-written medical textbook'; 'first surgical atlas'; 'Female surgeons were also illustrated for the first time'. Kvinnoperspektiv. Citatet gäller var han bodde, inte uttryckligen var boken skrevs. | halsa | 2 |
| 24 | Tsunamin 1498 sköljer bort hallen kring Stora Buddha i Kamakura | Q672056 | **20 September 1498**; Kōtoku-in, Kamakura, Kanagawa, Japan. WP: “washed away in the tsunami resulting from the Nankai earthquake of 20 September 1498” | [WP Kōtoku-in](https://en.wikipedia.org/wiki/K%C5%8Dtoku-in) | Händelsen är tsunamin/jordbävningen (egen artikel 'Meiō Nankai earthquake' gav 404). Stora Buddha i Kamakura 1252 finns redan som egen händelse; denna gäller 1498 och bör ha jordbävningens epicentrum som huvudplats om en andra källa hittas. Tidigare stormar 1334 och 1369 också nämnda. | katastrofer | 2 |

## Reserver (inte med i de 24)

- **Khanatet Sibir i västra Sibirien** (Khanate of Sibir, Q190513; end of the 15th century; Tjimgi-Tura (Tyumen) / Qashliq (Sibir), västra Sibirien, Ryssland): Källorna skiljer sig: Samma artikel säger också att khanatet och staden Tyumen grundades av Taibuga 'sometime in the 13th century' och att Ibak dödade Mar 'sometime between 1464 and 1480'. Året är bara ett sekelslut och artikeln är intern oense; därför reserv. Enda Sibirien-kandidaten. Khanty, Mansi och selkuper (ursprungsfolk) nämns i artikeln. Intervallet 1400–1500 är sekelgränser, inte källans spann.
- **Jaintemplet i Ranakpur börjar byggas** (Ranakpur Jain temple, Q12448686; 1439 (pillar inscription; other years also given); Ranakpur, Rajasthan, Indien): Källorna skiljer sig: Artikeln ger flera byggår: 1389 (byggstart), en kopparplåt 1436, pelarinskrift 1439, 'fifty years from 1446' (till 1496) och byggtid till 1458; infoboxen anger 1437. Datering för oklar för batch 1; behöver en tillförlitlig årsangivelse (t.ex. kopparplåten 1436). Årtalet 1439 är pelarinskriftens; byggstart 1389 nämns också i artikeln. Koordinat från 25°6′56,68″N 73°28′22,19″E.
- **Kazakiska khanatet etableras** (Kazakh Khanate, Q1433867; 1465; Kazakstans stäpp (exakt plats omtvistad)): Källorna skiljer sig: Artikeln: ingen konsensus om plats och tid; kazakisk historieskrivning anger 1465, rysk (Sultanov) dödsåret för Abulkhair-khan 1470–1471; Janibek och Kerei bosatte sig 'around 1470'. Platsen för bildandet är uttryckligen omstridd i artikeln, så ingen ort föreslås. Datering från Muhammad Haidar Dughlats Tarikh-i Rashidi (artikeln).
- **Yongle-encyklopedin** (Yongle Encyclopedia, Nanjing; beställd 1403, klar 1408): daterad, men Kina-kvoten var full. Stark reserv.
- **Wang Dayuan vid Singapore, cirka 1330**; **Muhammad bin Tughluqs huvudstadsflytt till Daulatabad 1327**; **Mun Ik-jeoms bomullsfrö 1363/1364** (Korea); **Kilikiens fall 1375**: daterade men utanför kvoten.
- **Röda turbanupproren 1351–1368**: krig som mynnar ut i Mingdynastin (finns redan som `ming`).

**Öppnade men utan daterad händelse (inga kandidater):** Madhava och Kerala-skolan, Parameshvara, Safaviderordens ursprung, Zeami och Fūshikaden (artikeln ger inget årtal i den öppnade texten). **Inte öppnade** (taket för antal sidor nåddes): Ilkhanatets upplösning, Orhan och Bursa, Kashmirsultanatet, Ashikaga-shogunatet, Gyeongbokgung, Aq Qoyunlu. Hồng Đức-koden, Amasya Bimarhane och Meiō-jordbävningen gav 404 (tsunamin 1498 bygger på artikeln om Kōtoku-in).

## Slagsidan (öppen redovisning)

1. **Kina är inte överrepresenterat** (4 av 24), men **Sydostasien är det** (7): det fyller en tom del av kartan men speglar att Burma och Indonesien har välbelagda inskrifter och dikter. Västasien har 5, Centralasien bara 2.
2. **Kaukasus, Sibirien och Arabiska halvön** har ingen kandidat. Ryssland och Georgien/Armenien ligger delvis i `Europa` i `region()`.
3. **Tungt åt hov, religion och skrifter:** kultur, religion och civilisationer är 11 av 24. Vardagsliv, kvinnor och ursprungsfolk är glest: Shin Sawbu (drottning i Pegu) är den enda kvinnliga huvudpersonen.
4. **Prioritet och oenighet:** David-vaserna ("tidigaste daterade blåvita porslinet"), Ch'oe Musŏn, al-Kashi och Sabuncuoğlu är "först"-påståenden, och sju har en öppen oenighet i artikeln om året eller tolkningen (David-vaserna, Lan Xang, Hormuz, Jami' al-tawarikh, Ch'oe Musŏn, Hafez död, Sulu 1405 mot 1457).
5. **Bara engelska Wikipedia.** Inga primärkällor öppnade; alla blir `source-checked`.

## Batchbedömning

| Batch | Innehåll | Antal | Kommentar |
|---|---|---:|---|
| 1 | Nr 1–11 | 11 | År och ort i öppnad källa. |
| 2 | Nr 12–24 | 13 | Plats saknas eller året är omstritt (till exempel Hormuz, Amasya, Nong Shu, tokenvalutan, Nagarakretagama, Ch'oe Musŏn, al-Kashi, Sulu). |
| 3 (om reserverna dateras) | Reserverna ovan | högst 9 | Egen källsökning först. |

**Bedömning: 2 batcher om 11 respektive 13 (båda under 20).** Alternativt tre om 8 om bygget ska hållas i korta pull requests. Fördelning i batch 1: Sydostasien 5, Östasien 2, Sydasien 2, Centralasien 1 och en kandidat i Tibet; i batch 2: Västasien 5, Östasien 3, Sydasien 2, Sydostasien 2, Centralasien 1.

## Källplan för bygget

1. **Engelska Wikipedia** (artiklarna i tabellen) som första källa. Hellre den källa Wikipedia själv hänvisar till, när den går att öppna.
2. **Wikidata** för koordinat och Q-id. Wikidata räknas inte som oberoende källa till årtal som kommer från Wikipedia (beslut 2026-12-07, #2977). Wikidatas årtal är inte öppnade i förstudien.
3. Omstridda påståenden och "först"-påståenden skrivs med "enligt …" och "källorna skiljer sig" i `note`, och höjs aldrig till `two-sources`.
4. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request, och Antalet oöversatta texter får inte öka. Högst 20 händelser per pull request.
5. **Platsen:** där tabellen säger att artikeln inte anger platsen för själva händelsen sätts `locationPrecision` på region- eller landsnivå tills en källa för orten är öppnad (som i beslutet om kejsarsnittet i Kahura).
6. **Nedladdning hemifrån (valfritt, rekommenderat före bygget):** filen läses av `python3 tools/hamta_lokalt.py --teman <fil>`. Den tar Wikidata-id på de numrerade raderna och de engelska Wikipedia-länkarna; reserverna står i löptext och tas inte med förrän de får en numrerad rad. Kommandot står i [översikten](../../forstudier/2026-12-15-tackning-urval-2880.md).
7. Batchgranskning före release: `historiker` (alla), `geograf` för platserna i batch 2, `antropolog` för Shin Sawbu och Sulu, och språkexpert för namnformer (Jami' al-tawarikh, Nagarakretagama, Kalyani-inskrifterna).

## Begränsningar

- **Hur uppgifterna togs fram:** tre läsare (hjälpagenter) öppnade engelska Wikipedia som råtext 2026-12-15 efter strikta regler (inget ur minnet, ett ordagrant citat för år och ett för plats per kandidat). Jag kontrollerade sedan **maskinellt att varje citat finns ordagrant i den sparade artikeltexten (0 fel)** och jämförde mot alla befintliga händelser och alla andra godkända urval. Jag har **inte** läst alla artiklar i sin helhet själv; källan ska öppnas på nytt av den som bygger.
- Wikipedia gav 429 under delar av passet (Wikipedias API för Q-id svarade långsamt). UNESCO och Britannica öppnades inte.
- Texten i tabellen är min egen korta sammanfattning; citaten på engelska är högst en mening ur artikeln, som underlag för kontroll, och kopieras inte in i datan.
- Citaten för al-Kashi och Nagarakretagama är kapade före symboler (π) som den rensade texten saknar.
- Hafez-platsens citat gäller graven, inte dödsorten.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (11) och batch 2 (13) som de står?** *Rekommendation:* ja. Batch 2 byggs med region eller land som plats tills orten är belagd.
2. **Ganden-klostret i Tibet: ska platsen skrivas "Tibet (Kina)"?** *Rekommendation:* ja, enligt mönstret i beslutet om den svenska regeringens hållning.
3. **Ska Kaukasus och Sibirien få en egen källsökning?** *Rekommendation:* ja, i bygget av batch 2 (reservlistan har Sibir). Vi tar bara det som får en daterad källa.
4. **Ska natur, klimat och rymden i Asien 1300–1400-tal få ett eget issue** (de är tomma och Wikipedia gav ingen daterad kandidat)? *Rekommendation:* ja, med andra källor än Wikipedia (till exempel trädringsdata och astronomiska register). Jag har inte skapat något.
