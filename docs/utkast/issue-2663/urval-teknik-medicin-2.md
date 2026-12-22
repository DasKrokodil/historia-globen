# Teknik och medicin: förslag på urval för Östasien, Västasien och Nordafrika, Latinamerika och Karibien samt Nordamerika (#3705, del av #2663)

**Status:** GODKÄNT 2026-12-15 enligt rekommendationerna i frågeavsnittet (beslut: [2026-12-15-teman-urval-teknik-medicin-2-godkant](../../beslut/2026-12-15-teman-urval-teknik-medicin-2-godkant.md)). Ursprungligen FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Gjord av Claude Code 2026-12-15. Föregående urval: [urval-teknik-medicin.md](urval-teknik-medicin.md) (Afrika söder om Sahara och Sydasien, godkänt 2026-12-10). Oceanien har eget förslag: [issue-3204](../issue-3204/urval-oceanien.md).

## Kort sammanfattning

- **37 kandidater med daterad källa**: Östasien 9, Västasien och Nordafrika 7, Latinamerika och Karibien 12, Nordamerika 9. Nio kandidater till saknar årtal eller plats för själva händelsen i det jag öppnade och står som reserv, se "Reserver".
- **Bygget blir 2 batcher om högst 20** (20 + 17) om bara de 37 tas. Får reserverna daterade källor blir det 3 batcher (högst 46 händelser).
- **Batch 1 (20 st)** är de kandidater där årtalet *och* platsen står i den öppnade källan. **Batch 2 (17 st)** är de där platsen eller en andra källa först måste hittas i bygget.
- **Slagsidan mot Europa** (och mot 1900-talet) redovisas öppet längre ner. Kort: Europa har 127 av 328 synliga händelser i vetenskap och hälsa (39 %). Förslaget minskar glappet men gör det inte jämnt.
- **Minst 11 av 37 kandidater rör prioritet eller oenighet** (vem var först, vem fick äran, vad som är omstritt). De skrivs som "enligt …" och "källorna skiljer sig" och stannar på `source-checked`.
- **Alla uppgifter kommer ur engelska Wikipedia**, som jag öppnade 2026-12-15 som råtext (sekundärkälla). Wikidata-id är Wikipedias egen länk till posten (`pageprops`); Wikidatas årtal är inte öppnade. Ingen uppgift är skriven ur minnet. Wikipedia räknas som sekundärkälla, så högst `source-checked`.
- **Passar:** Opus för urvalet, Sonnet medium för bygget av batcherna.

## Utgångsläget (mätt 2026-12-15 på `main`, 4aa47e4)

Räknat på händelser som visas (inte `draft`) med punktgeometri, kategorierna `vetenskap` och `halsa`. Världsdelen kommer ur `region()` i `tools/tackningsrapport.py`; delområdena är mina grova gränser på koordinater (Nordafrika = Afrika norr om 18° N; Västasien = Asien väster om 62° Ö och söder om 46° N; Östasien = Asien öster om 100° Ö och norr om 20° N, samt norr om 36° N öster om 75° Ö; Latinamerika = Amerika söder om 23,5° N). Skriptet ligger inte i repot; gränserna är en uppskattning och skiljer sig från FN:s indelning för några platser.

| Område | vetenskap | hälsa | summa | alla kategorier |
|---|---:|---:|---:|---:|
| **Europa** | 94 | 33 | **127** | 1 210 |
| Östasien | 20 | 14 | 34 | 303 |
| Västasien | 18 | 2 | 20 | 183 |
| Nordafrika | 11 | 8 | 19 | 132 |
| Afrika söder om Sahara | 22 | 12 | 34 | 329 |
| Sydasien | 17 | 8 | 25 | 151 |
| Sydöstasien | 2 | 3 | 5 | 60 |
| Centralasien och övrigt Asien | 2 | 0 | 2 | 24 |
| Latinamerika och Karibien | 12 | 11 | 23 | 244 |
| Nordamerika | 12 | 4 | 16 | 195 |
| Oceanien | 14 | 9 | 23 | 261 |

Tre områden i det här issuet är tunnast i hälsa: Västasien har 2 hälsohändelser mot 33 i Europa.

## Hur tabellen ska läsas

- **År** står som i källan (f.Kr. och e.Kr. utskrivet). Vid bygget räknas de om till astronomiska år (0 = 1 f.Kr.).
- **Källa:** WP = engelska Wikipedia, artikeln länkad, öppnad 2026-12-15 som råtext. Citat och siffror nedan är ur den artikeln.
- **Plats:** "saknas" betyder att artikeln jag öppnade inte anger platsen för själva händelsen (en födelseort eller var en forskare dog räknas inte). Sådana kandidater är batch 2 tills platsen har en källa.
- **Batch:** 1 = årtal och plats i öppnad källa, 2 = platsen eller en andra källa återstår.
- Alla kandidater är nya: jag jämförde med de befintliga händelserna i vetenskap och hälsa i områdena och fann ingen dubblett. Pacemaker-artikeln ger två kandidater (nr 23 i Colombia och nr 35 i Kanada).

## Östasien (9)

| Nr | Kandidat | Wikidata | Vad källan säger (år, plats) | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|---|:-:|
| 1 | Cheomseongdae, observatoriet i Gyeongju | Q562765 | Byggdes under drottning Seondeoks regering (632–647 e.Kr.) i Silla, i Gyeongju, Sydkorea. WP: äldsta bevarade astronomiska observatoriet i Asien, "possibly even the world". | [WP Cheomseongdae](https://en.wikipedia.org/wiki/Cheomseongdae) | Byggår anges som regeringstid, inte som år. "Äldst" är WP:s påstående och skrivs som "enligt Wikipedia". | vetenskap | 1 |
| 2 | Zu Chongzhi beräknar π och inför Daming-kalendern | Q227444 | 464 flyttade Zu till Louxian (i dag Songjiang, Shanghai) och sammanställde Daming-kalendern och räknade ut π; kalendern "introduced by him in 465". | [WP Zu Chongzhi](https://en.wikipedia.org/wiki/Zu_Chongzhi) | 464 (sammanställd) och 465 (införd) är två led i samma arbete; skrivs som spann. Själva π-värdet öppnade jag inte i text och tas med först vid bygget. | vetenskap | 1 |
| 3 | Bi Sheng, rörlig typ av bränd lera | Q200662 | Uppfunnen mellan 1039 och 1048 (WP:s ingress); Shen Kuos *Dream Pool Essays* anger kejsartiden Qingli, 1041–1048. Bi Sheng dog 1051. Uppfinningen är bara belagd i Shen Kuos bok. | [WP Bi Sheng](https://en.wikipedia.org/wiki/Bi_Sheng) | **Källorna skiljer sig om året** (1039–1048 mot 1041–1048). Bara en samtida källa. Plats saknas. Spridningslinjer (Jikji 1377 finns redan) hör till #2604. | vetenskap | 2 |
| 4 | Qin Jiushao skriver *Shùshū Jiǔzhāng* | Q565225 | WP: skrev boken 1247, med en allmän form av den kinesiska restsatsen. Samma år nämns hans regnmätare ("Tianchi basins") som "widely used in 1247". | [WP Qin Jiushao](https://en.wikipedia.org/wiki/Qin_Jiushao) | Han föddes i Ziyang, Sichuan; platsen för verket saknas. Förtjänst ("discovering Horner's method") är WP:s formulering. | vetenskap | 2 |
| 5 | Guo Shoujing färdigställer Shoushi-kalendern | Q733082 | WP: Kublai Khan lät Guo, Zhang och Wang Xun bygga 27 observatorier i Kina; 1280 var kalendern klar (året 365,2425 dygn); 1283 befordrades Guo. | [WP Guo Shoujing](https://en.wikipedia.org/wiki/Guo_Shoujing) | Plats för arbetet saknas (27 observatorier över hela Kina). | vetenskap | 2 |
| 6 | Seki Takakazu och resultanten | Q470531 | WP: *Hatsubi Sanpō* 1674; resultanten (*Kaifukudai no Hō*) 1683; determinanten "no later than 1710". Seki var feodalt ämbetsman i Kōfu. | [WP Seki Takakazu](https://en.wikipedia.org/wiki/Seki_Takakazu) | Verben är "attributed to him". I boken 1674 gav han inte hela eliminationen; elevens förklaring kom 1685. Plats för verket saknas. | vetenskap | 2 |
| 7 | Chang Yŏngsil och Koreas regnmätare | Q494615 | WP: Chang "is often claimed to have invented Korea's first rain gauge in 1441" (cheugugi); 1442 infördes en standardiserad regnmätare med mått (42,5 cm hög, 17 cm i diameter) i hela landet. | [WP Chang Yŏngsil](https://en.wikipedia.org/wiki/Chang_Y%C5%8Fngsil) | **Prioritet:** WP skriver att regnmätare användes i antikens Grekland och Indien. Skrivs som "Koreas första" enligt källan, inte som världens första. Plats saknas utöver hovet. | vetenskap | 2 |
| 8 | Suzuki Umetarō: aberic acid ur risklid | Q3369717 | WP: 1910 utvann Suzuki ur risklid ett vattenlösligt komplex av näringsämnen som han kallade aberic acid och som botade beriberi. Funk isolerade samma komplex och föreslog namnet "vitamine" 1912; 1935 renades ämnet och beskrevs som tiamin. | [WP Umetaro Suzuki](https://en.wikipedia.org/wiki/Umetaro_Suzuki) | **Prioritetsfråga** (Suzuki 1910 mot Funk 1912). Skrivs öppet. Plats saknas. | halsa | 2 |
| 9 | Projekt 523 och Tu Youyou söker malariamedel | Q462843 | WP: det hemliga Projekt 523 startade 23 maj 1967; 1969 blev Tu chef för sin grupp; 1971 hade hennes grupp prövat över 2 000 traditionella recept och 380 växtextrakt på möss. Nobelpriset i medicin 2015. | [WP Tu Youyou](https://en.wikipedia.org/wiki/Tu_Youyou) | **Året för artemisininet** öppnade jag inte; 1971 är bara siffran för genomgången. Plats för arbetet saknas (Beijing nämns för hennes utbildning). | halsa | 2 |

## Västasien och Nordafrika (7)

| Nr | Kandidat | Wikidata | Vad källan säger | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|---|:-:|
| 10 | Al-Jazari skriver boken om mekaniska anordningar | Q81627 | WP: boken (1206) beskriver 50 mekaniska anordningar med bygginstruktioner; den första utgåvan beställdes i april 1206 vid artukidernas hov. Al-Jazari var från Jazira i Mesopotamien (1136–1206). | [WP Ismail al-Jazari](https://en.wikipedia.org/wiki/Ismail_al-Jazari) | WP tillskriver honom flera "första" (vevaxel, kamaxel). Skrivs som "enligt Wikipedia". Platsen är artukidernas hov i Jazira; exakt stad öppnade jag inte. | vetenskap | 1 |
| 11 | Bimaristan i Bagdad, första dokumenterade allmänna sjukhuset | Q1293141 | WP: det första dokumenterade allmänna sjukhuset byggdes i Bagdad 805 av Harun al-Rashid och hans vesir Yahya ibn Khalid. Omkring år 1000 hade Bagdad fem sjukhus till; ett grundat 981 av Adud al-Dawlah leddes av al-Razi. | [WP Bimaristan](https://en.wikipedia.org/wiki/Bimaristan) | **Källorna skiljer sig:** kalifen al-Walid I "sometimes credited" med ett fast sjukhus i Damaskus 707, "disputed by historians". Skrivs öppet. | halsa | 1 |
| 12 | Qalawuns komplex med sjukhus i Kairo | Q1237010 | WP: komplexet (madrasa, mausoleum och bimaristan) byggdes av sultan al-Mansur Qalawun 1284–1285, i Islamic Cairo vid Bayn al-Qasrayn. Sjukhuset var i bruk i över 500 år och revs 1910. | [WP Qalawun complex](https://en.wikipedia.org/wiki/Qalawun_complex) | Bygget tog "reportedly 13 months". Sjukhusdelens egen öppningsdag öppnade jag inte. | halsa | 1 |
| 13 | Herophilos dissekerar människokroppar i Alexandria | Q312500 | WP: Herophilos (335–280 f.Kr.) föddes i Chalcedon och verkade större delen av livet i Alexandria; han var "the first scientist to systematically perform scientific dissections of human cadavers". | [WP Herophilos](https://en.wikipedia.org/wiki/Herophilos) | **Omstritt:** Tertullianus och Celsus skriver att han vivisekterade minst 600 fångar, "disputed by many historians". Inget enskilt år; skrivs som verksamhetstid. | halsa | 1 |
| 14 | Banū Mūsā mäter himlen i Bagdad | Q423210 | WP: de tre bröderna (en persisk släkt) observerade från sitt hus på en bro i Bagdad: Regulus 840–841, 847–848 och 850–851, Ursa Major 847–848 och solens högsta och lägsta höjd 868–869. | [WP Banū Mūsā brothers](https://en.wikipedia.org/wiki/Ban%C5%AB_M%C5%ABs%C4%81_brothers) | Boken om geniala anordningar öppnade jag inte datering för; här används bara observationerna. | vetenskap | 1 |
| 15 | Ebers-papyrusen | Q310301 | WP: egyptisk medicinsk papyrus, daterad till cirka 1550 f.Kr.; troligen kopierad efter äldre texter. Köpt av Georg Ebers i Luxor vintern 1873–1874. | [WP Ebers Papyrus](https://en.wikipedia.org/wiki/Ebers_Papyrus) | **Plats saknas:** Luxor är bara inköpsplatsen. Behöver en källa för var den skrevs eller hittades. | halsa | 2 |
| 16 | Esagil-kin-aplis diagnoshandbok | Q5396676 | WP: Esagil-kin-apli var lärdomschef hos den babyloniska kungen Adad-apla-iddina (1067–1046 f.Kr.) och är känd för *Sakikkū*, en medicinsk handbok med över 3 000 poster på 40 tavlor. | [WP Esagil-kin-apli](https://en.wikipedia.org/wiki/Esagil-kin-apli) | Årtalet är kungens regeringstid, inte handbokens exakta år. **Plats saknas** i det jag läste. | halsa | 2 |

## Latinamerika och Karibien (12)

| Nr | Kandidat | Wikidata | Vad källan säger | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|---|:-:|
| 17 | Hospital San Nicolás de Bari i Santo Domingo | Q5908594 | WP: bygget började 1503 i Santo Domingo, Dominikanska republiken. WP: sjukhuset är erkänt av UNESCO som det äldsta byggda sjukhuset i Amerika (ruin sedan före 1908). | [WP Hospital San Nicolás de Bari](https://en.wikipedia.org/wiki/Hospital_San_Nicol%C3%A1s_de_Bari) | "Äldst" är UNESCO:s och WP:s uppgift; skrivs som sådan. Öppningsår öppnade jag inte; 1503 är byggstart. | halsa | 1 |
| 18 | Badianus-manuskriptet i Tlatelolco | Q2204297 | WP: en aztekisk växtbok om 250 växters läkeegenskaper, skriven 1552 av Martín de la Cruz på nahuatl vid Colegio de Santa Cruz de Tlatelolco och översatt till latin av Juan Badiano. Den första illustrerade vetenskapliga texten om nahuamedicin och botanik som gjorts i Amerika. | [WP Libellus de Medicinalibus Indorum Herbis](https://en.wikipedia.org/wiki/Libellus_de_Medicinalibus_Indorum_Herbis) | Nahuatloriginalet finns inte kvar; vi har den latinska versionen. Skrivs så. Urfolksperspektivet i texten ska granskas av antropologen. | halsa | 1 |
| 19 | Patioprocessen: Medina silverutvinning i Pachuca | Q7145044 | WP: processen (kvicksilveramalgamering) användes först i stor skala av Bartolomé de Medina i Pachuca, Mexiko, 1554. | [WP Patio process](https://en.wikipedia.org/wiki/Patio_process) | "Först i stor skala" är WP:s formulering. Följder (gruvarbete i Potosí) hör inte till kortet utan egen källa. | vetenskap | 1 |
| 20 | Vital Brazil och serumterapiinstitutet i São Paulo | Q1797510 | WP: 1901 grundade delstaten São Paulo ett nytt serumterapiinstitut och gav Vital Brazil ledningen. Han är känd för det polyvalenta serumet mot ormbett. | [WP Vital Brazil](https://en.wikipedia.org/wiki/Vital_Brazil) | Året för själva serumet öppnade jag inte; kortet skrivs om institutet 1901. | halsa | 1 |
| 21 | Miramontes syntetiserar norentisteron i Mexico City | Q535388 | WP: 15 oktober 1951 slutförde Luis Miramontes, under Carl Djerassi och George Rosenkranz vid Syntex i Mexico City, den första syntesen av ett p-piller (norentisteron). | [WP Luis E. Miramontes](https://en.wikipedia.org/wiki/Luis_E._Miramontes) | **Äran:** WP kallar honom "co-inventor", och citerar Djerassi. Skrivs öppet. | halsa | 1 |
| 22 | Quipu: knutna snören och Caral | Q185292 | WP: Ruth Shady anser att hon funnit en protoquipu, cirka 5 000 år gammal, i Caral, Peru. Platsen är daterad till 3000–1800 f.Kr. | [WP Quipu](https://en.wikipedia.org/wiki/Quipu) | **Omstritt:** WP skriver att påståendet "has yet to be thoroughly evaluated". Skrivs som möjligt. | vetenskap | 2 |
| 23 | Pacemaker i Bogotá 1958 | Q372713 | WP: 1958 byggde den colombianske läkaren Alberto Vejarano Laverde och ingenjören Jorge Reynolds Pombo en extern pacemaker (45 kg, 12 V bilbatteri) kopplad till elektroder på hjärtat. | [WP Pacemaker](https://en.wikipedia.org/wiki/Pacemaker) | Samma år: Bakken i Minneapolis och Elmqvist och Senning i Solna (8 oktober 1958). **Plats:** Colombia anges; Bogotá står inte i det jag läste. | halsa | 2 |
| 24 | Cinchona: berättelsen om grevinnan av Chinchón | Q160090 | WP: berättelsen säger att barken botade grevinnan av Chinchón, vicekungens maka i Peru, 1638. Berättelsen antecknades först av Sebastiano Bado 1663. | [WP Cinchona](https://en.wikipedia.org/wiki/Cinchona) | **Omstridd:** Ana de Osorio gifte sig 1621 och dog 1625, flera år före grevens utnämning 1628. Passar "sant eller myt" och ska skrivas som omstridd. Plats: Peru (vicekungadömet). | halsa | 2 |
| 25 | Oswaldo Cruz och sanerar Rio de Janeiro | Q979554 | WP: 25 maj 1900 skapades federala serumterapiinstitutet med Cruz som teknisk chef; 1902 blev han generaldirektör; 9 juni 1904 lade regeringen fram hans förslag om obligatorisk smittkoppsvaccination; 1907 fick han guldmedalj i Berlin för saneringen av Rio de Janeiro. | [WP Oswaldo Cruz](https://en.wikipedia.org/wiki/Oswaldo_Cruz) | Flera år i samma biografi; ett kort behöver ett enda skeende. Förslag: 1904 (vaccinlagen). | halsa | 2 |
| 26 | Projekt Cybersyn i Chile | Q1147211 | WP: ett chilenskt beslutsstödssystem 1971–1973 under Allende, med Stafford Beer som huvudarkitekt; i juli 1971 kontaktade Fernando Flores Beer; projektet slutade vid kuppen 11 september 1973. Enligt Eden Medina hade 26,7 % av de förstatligade industrierna anslutits i maj 1973. | [WP Project Cybersyn](https://en.wikipedia.org/wiki/Project_Cybersyn) | Plats för utvecklingen (Santiago) öppnade jag inte. Politiskt laddat: skrivs sakligt, utan värdering. | vetenskap | 2 |
| 27 | Patarroyo och malariavaccinet SPf66 | Q977933 | WP: kandidaten utvecklades först 1987 i Colombia och prövades av WHO i Gambia, Tanzania och Thailand med blandat resultat; en Cochrane-granskning 2009 bedömde det som verkningslöst i Afrika och Asien och med 28 % effekt i Sydamerika. | [WP Manuel Elkin Patarroyo](https://en.wikipedia.org/wiki/Manuel_Elkin_Patarroyo) | **Omstritt:** resultaten skiljer sig mellan världsdelar. Skrivs öppet; inget "genombrott". Plats: Colombia, stad saknas. | halsa | 2 |
| 28 | Pró-Álcool, Brasiliens etanolprogram | Q10355059 | WP: det nationella alkoholprogrammet lanserades 1975 för att ersätta bensin med etanol ur sockerrör; ett dekret 20 februari 1931 krävde redan 5 % etanol i importerad bensin. | [WP History of ethanol fuel in Brazil](https://en.wikipedia.org/wiki/History_of_ethanol_fuel_in_Brazil) | Nationellt program, ingen enskild plats. Kategori `vetenskap` är den som passar minst; kan strykas. | vetenskap | 2 |

## Nordamerika (9)

| Nr | Kandidat | Wikidata | Vad källan säger | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|---|:-:|
| 29 | Hohokams bevattningskanaler i Arizona | Q1255768 | WP: Hohokam fanns i södra centrala Arizona 300–1500 e.Kr.; bevattningsnäten 800–1400 e.Kr. jämförs med Främre Orientens, Egyptens och Kinas; 1300 e.Kr. försörjde de den största befolkningen i sydvästra USA. | [WP Hohokam](https://en.wikipedia.org/wiki/Hohokam) | **Källan skiljer sig själv:** kanaler redan under tidig jordbruksperiod (uppgiften "as early as 2000 BCE" gäller bosättning). Skrivs som spann. Plats: regionen (södra centrala Arizona). | vetenskap | 1 |
| 30 | Pennsylvania Hospital grundas | Q1273145 | WP: grundat 11 maj 1751 av Benjamin Franklin och Thomas Bond; första byggnaden öppnades 6 februari 1752 vid High Street (nu Market Street), Philadelphia. | [WP Pennsylvania Hospital](https://en.wikipedia.org/wiki/Pennsylvania_Hospital) | WP skriver att det var "the second public hospital in t…"; meningens fortsättning öppnade jag inte. Skrivs utan "första". | halsa | 1 |
| 31 | Boylston ympar mot smittkoppor i Boston | Q8063463 | WP: under smittkoppsutbrottet i Boston 1721 ympade Zabdiel Boylston två av honom förslavade afrikaner (Jack, 36, och sonen Jackey, 2) och sin egen son Thomas, 6, med var från smittkoppssår; metoden hade "previously used in Africa". Han ympade cirka 248 personer. | [WP Zabdiel Boylston](https://en.wikipedia.org/wiki/Zabdiel_Boylston) | **Känsligt:** förslavade människor utsattes för försöket. Skrivs sakligt, med deras kunskap och villkor. Jämförs med variolation i Kina och Japan (finns). Antropologen granskar. | halsa | 1 |
| 32 | Crawford Long använder eter vid en operation i Jefferson | Q248037 | WP: 30 mars 1842 avlägsnade Long en tumör i nacken med eter i Jefferson, Jackson County, Georgia; resultaten publicerades 1849 i *Southern Medical and Surgical Journal*. William Morton genomförde sin demonstration 16 oktober 1846 "unaware of Long's prior work". | [WP Crawford Long](https://en.wikipedia.org/wiki/Crawford_Long) | **Prioritetsstrid** mot händelsen `eterdagen-1846` (finns). Longs försök gjordes tidigare men publicerades först 1849. Skrivs öppet; hans tidigare försök på förslavade personer nämns också i WP. | halsa | 1 |
| 33 | Transistorn uppfinns på Bell Labs | Q5339 | WP: 17 november–23 december 1947 gjorde John Bardeen och Walter Brattain vid Bell Labs i Murray Hill, New Jersey, försöken som gav den första punktkontakttransistorn; Nobelpriset i fysik 1956 delades med Shockley. | [WP Transistor](https://en.wikipedia.org/wiki/Transistor) | Spann november–december 1947. Shockleys andel (junctiontransistorn) tas inte med här. | vetenskap | 1 |
| 34 | ENIAC invigs vid University of Pennsylvania | Q169399 | WP: klar 1945, första praktiska körning 10 december 1945, högtidligt invigd vid University of Pennsylvania 15 februari 1946. | [WP ENIAC](https://en.wikipedia.org/wiki/ENIAC) | "Första" är WP:s formulering ("first programmable, electronic, general-purpose digital computer"). Skrivs som sådan. | vetenskap | 1 |
| 35 | Hopps bygger den första externa pacemakern i Toronto | Q372713 | WP: 1950 konstruerade den kanadensiske ingenjören John Hopps den första externa pacemakern efter observationer av kirurgerna Wilfred Bigelow och John Callaghan vid Toronto General Hospital. | [WP Pacemaker](https://en.wikipedia.org/wiki/Pacemaker) | Samma artikel som nr 23: olika länder, olika händelser. | halsa | 1 |
| 36 | Till och McCulloch visar att stamceller finns | Q505514 | WP: James Till vid University of Toronto visade tillsammans med Ernest McCulloch att stamceller finns; 1963 publicerade de resultaten i *Nature*; deras gemensamma artiklar är 1961–1969. | [WP James Till](https://en.wikipedia.org/wiki/James_Till) | Året för själva försöken (1961?) står bara som artikelperiod; kortet skrivs 1963. | halsa | 1 |
| 37 | Franklin och åskledaren | Q7973 | WP: Franklin "conceived" spetsiga åskledaren 1749; den första jordade åskledaren sattes upp av Prokop Diviš i Přímětice (Mähren) i juni 1754. | [WP Lightning rod](https://en.wikipedia.org/wiki/Lightning_rod) | **Omstritt prioritet:** debatt om Divišs maskin räknas som egen uppfinning. Platsen för Franklins verk står inte i det jag läste, och Diviš ligger i Europa. | vetenskap | 2 |

## Reserver (inte med i de 37)

Dessa öppnade jag, men artikeln anger inget årtal (eller ingen plats) för själva händelsen, så de kan inte bli händelser förrän en källa med datering öppnats. Inga uppgifter nedan är ur minnet; det är det artikeln saknar.

- **Sun Simiao** (Q981193, Östasien): *Beiji qianjin yaofang* nämns utan årtal (581–682).
- **Song Ci** (Q709231, Östasien): *Collected Cases of Injustice Rectified* nämns utan årtal (1186–1249).
- **Ibn al-Shatir** (Q718169, Västasien): arbete i Umayyad-moskén i Damaskus; inget daterat verk.
- **Abu Bakr al-Razi** (Q169234, Västasien): bok om smittkoppor och mässling utan årtal (död 925 eller 935).
- **Ibn al-Nafis** (Q319146, Nordafrika och Västasien): lungcirkulationen i en kommentar utan årtal; handskriften återfanns 1924.
- **Fajada Butte, Chaco Canyon** (Q5431375, Nordamerika): solpunktens ålder står inte i artikeln; upptäckt 1977.
- **Polio vaccine** (Q1519099, Nordamerika): Salks vaccin "announced in 1955"; platsen saknas.
- **Houssay** (Q237160) och **Leloir** (Q233985, Latinamerika): Nobelpris 1947 respektive 1970; årtalen för upptäckterna saknas.

**Inte öppnade, ingen uppgift:** Wikipedia gav 429 för några sidor (Hata Sahachirō, Takamine Jōkichi, Al-Nuri-sjukhuset, VA-MENGOC-BC, Waywaka, El Manatí). De är inte med i förslaget. Tumaco–La Tolita öppnade jag, men artikeln nämner inget metallarbete.

## Slagsidan mot Europa (öppen redovisning)

1. **Utgångsläget:** Europa har 127 av 328 synliga händelser i vetenskap och hälsa (39 %); de fyra områdena i det här issuet har tillsammans 112 (34 %).
2. **Efter 37 nya händelser:** de fyra områdena får 149 (41 %), Europa blir 127 av 365 (35 %). Glappet vänds i antal, men det gäller fyra områden tillsammans mot en enda världsdel, och räknat per händelse i alla kategorier har Europa fortfarande 39 % av allt som visas.
3. **Tyngd åt 1900-talet och västerländsk vetenskapshistoria:** 17 av 37 kandidater är från 1700 och senare, och 8 av Nordamerikas 9 kandidater är från 1700-talet och framåt (bara Hohokam är äldre). Många är nobelpris- och institutionshistoria (Transistor, ENIAC, Till och McCulloch, Tu Youyou). Det speglar vad som är lätt att datera i engelska Wikipedia, inte vad som var viktigast.
4. **Urfolkens teknik är underrepresenterad:** Hohokam och Quipu är med, men Fajada Butte (reserv) saknar datering, och inga Inuit-, Haudenosaunee- eller Amazonaskällor har öppnats. De kräver andra källor än Wikipedia (arkeologiska arbeten) och bör få ett eget issue innan batch 2.
5. **Antiken och medeltiden är tunn i Latinamerika och Nordamerika:** bara Quipu (Caral) och Hohokam ligger före 1500, vilket speglar svårigheten att datera.
6. **Bara engelska Wikipedia:** ingen kandidat har en primärkälla öppnad. Alla blir `source-checked`; `two-sources` kräver en andra öppnad källa (till exempel Wikidata eller en museisida).

## Batchbedömning

| Batch | Innehåll | Antal | Kommentar |
|---|---|---:|---|
| 1 | Nr 1, 2, 10–14, 17–21 och 29–36 | 20 | Årtal och plats i öppnad källa. |
| 2 | Nr 3–9, 15, 16, 22–28 och 37 | 17 | Plats eller en andra källa återstår; nr 22 (Quipu) är här på grund av oenigheten. |
| 3 (om reserverna dateras) | Reserverna ovan (9 st) | högst 9 | Egen källsökning först. |

**Bedömning: 2 batcher om högst 20, eller 3 om reserverna tas.** Fördelning i batch 1: Östasien 2, Västasien och Nordafrika 5, Latinamerika 5, Nordamerika 8, alltså alla fyra områden representerade.

## Källplan för bygget

1. Engelska Wikipedia (artiklarna ovan) som första källa. Hellre den källa Wikipedia själv hänvisar till, när den går att öppna.
2. Wikidata för koordinat där posten har en. Wikidata räknas inte som oberoende källa till årtal som kommer från Wikipedia (beslut 2026-12-07, #2977).
3. Prioritets- och oenighetsfrågor (nr 3, 7, 8, 11, 13, 21, 22, 24, 27, 32, 37) skrivs med "enligt …" och "källorna skiljer sig" i `note` och höjs aldrig till `two-sources`.
4. Nr 31 (Boylston) och nr 18 (Badianus) granskas av `antropolog` i batchgranskningen före release; övriga av `historiker`, och `geograf` för platserna i batch 2.
5. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request. Högst 20 händelser per pull request.
6. **Nedladdning hemifrån (valfritt men rekommenderat för batch 2):** filen kan matas till `python3 tools/hamta_lokalt.py --namn teman-3 --teman docs/utkast/issue-2663/urval-teknik-medicin-2.md --push`. Den läser Wikidata-id och engelska Wikipedia-länkar ur tabellraderna ovan. Då får batch 2 hela artiklar och Wikidatas koordinater, och reserverna kan läggas till som numrerade rader efter ditt ok.

## Begränsningar

- Wikipedia gav 429 under hela passet och hämtningen tog lång tid. Sex artiklar kom inte med (se Reserver).
- Jag läste bara textutdrag (artiklarnas text, utan infobox och tabeller). Platser i infoboxar och koordinater är alltså inte öppnade.
- Delområdesgränserna i utgångsläget är grova (se ovan). Räkningen avser `main` 4aa47e4, 2026-12-15.
- Kategorin `vetenskap` används för teknik, som i förra urvalet.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (20) och batch 2 (17) som de står?** *Rekommendation:* ja. Alla 37 har årtal i en öppnad källa. Batch 2 tas först när platserna har en källa.
2. **Ska omstridda och känsliga kandidater med?** Nr 31 (Boylston, förslavade personer), nr 24 (Cinchona-myten), nr 27 (Patarroyo, omstritt vaccin), nr 26 (Cybersyn, politiskt laddat), nr 37 (Franklin/Diviš, prioritet). *Rekommendation:* ja, men alla skrivs öppet och granskas av antropologen respektive historikern före release. Nr 28 (Pró-Álcool) kan strykas, eftersom kategorin passar dåligt.
3. **Ska ett eget issue skapas för urfolkens teknik i Amerika** (Fajada Butte, Haudenosaunee, Amazonas) med andra källor än Wikipedia? *Rekommendation:* ja, före batch 2. Jag har inte skapat något.
4. **Ska reserverna (9 st) få en egen källsökning, eller strykas?** *Rekommendation:* sök källor i bygget av batch 2 och ta dem som batch 3 om de får daterade källor.
5. **Ska jag dela upp bygget i batch-issues nu?** *Rekommendation:* först efter ditt ja. Då skapar jag ett issue per batch (en per 20 händelser).
