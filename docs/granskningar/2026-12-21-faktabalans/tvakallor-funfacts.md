# Tvåkällskontroll av händelserna i fun facts (#4313)

Datum: 2026-12-21. Underlag: [faktabalansrapporten](rapport.md), punkt H8, och [beslutet 2026-12-21](../../beslut/2026-12-21-faktabalans-och-granskare-fran-folk.md).

**Urval:** alla 150 händelser som används i `data/funfacts.json` efter #4313, även de 7 nya fun facts med djup tid (före 10 000 f.Kr.).

**Regel:** nivån höjs till `two-sources` bara när en andra, oberoende källa har öppnats och både årtalet (inom händelsens egen osäkerhet) och platsen stämmer. Andra källan är Wikidata (CC0), läst med SPARQL på query.wikidata.org: datumegenskaperna (tillkomst, start, tidpunkt, publicering, upplösning med flera), koordinat (P625) och platsegenskaper (plats, publiceringsort, fyndort med flera). Wikidatas år före vår tideräkning saknar år 0 och räknas om (N f.Kr. = 1 − N). Händelser som har ändrats på grenarna för #4311 och #4312 (pull requests #4373 och #4380) rörs inte här, för att undvika krockar. Inga årtal eller platser är ändrade.

**Fun facts:** en fun fact får `two-sources` när alla dess händelser är `two-sources`. Det gäller nu 24 av 83 fun facts.

**Resultat:**

| Utfall | Antal |
|---|---|
| Redan `two-sources` | 56 |
| Redan oense (befintlig note), ingen höjning | 35 |
| Årtal saknas i andra källan, ingen höjning | 22 |
| Andra källan är en person eller ett ämne, ingen höjning | 9 |
| Plats saknas, ingen höjning | 8 |
| Höjd till `two-sources` | 7 |
| Höjs i #4373, inte här | 3 |
| Inget entydigt svar, ingen höjning | 2 |
| Ingen andra källa hittades, ingen höjning | 2 |
| Andra källan gäller något annat, ingen höjning | 2 |
| Höjs i #4380, inte här | 2 |
| Plats stämmer inte med händelsen, ingen höjning | 1 |
| Källorna skiljer sig (note), ingen höjning | 1 |

**Misstänkta fel:** Wikidatas koordinat för Enkapune Ya Muto (Q4532001) ligger norr om ekvatorn, cirka 165 km från platsen som Wikipedia anger; händelsens anteckning säger det nu. Utanför urvalet: Wikidata anger dödsåret för mammutungen Yuka (Q3573130) till omkring 26 000 f.Kr., medan händelsen `mammutungen-yuka` följer Wikipedias cirka 39 000 år sedan (omkring 37 000 f.Kr.). Yuka används inte i någon fun fact och ändrades inte; det bör tas i en senare källomgång.

## Lista

| Händelse | Start | Andra källans adress | Resultat | Vad källan visar |
|---|---|---|---|---|
| `afrikanska-frihandelsomradet` | 2018 | <https://www.wikidata.org/wiki/Q50828855> | Plats saknas, ingen höjning | Datum 2018-03-21 stämmer, men platsen anges bara som Afrika. |
| `afrikanska-unionen-bildas` | 2002 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `al-qarawiyyin-grundas` | 857 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `alltinget-grundas` | 930 | <https://www.wikidata.org/wiki/Q131279> | Plats stämmer inte med händelsen, ingen höjning | År 930 stämmer, men koordinaten är dagens parlamentshus i Reykjavík (41 km från Þingvellir). |
| `angkor-wat` | 1113 | <https://www.wikidata.org/wiki/Q43473> | Inget entydigt svar, ingen höjning | Två värden för tillkomst: 1100-talet (stämmer) och 802 (stämmer inte). Koordinat samma punkt. |
| `apollo-11` | 1969 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `apollo-11-stenarna` | -27999 | <https://www.wikidata.org/wiki/Q14755864> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `bain-fax` | 1843 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `bartolomeu-dias-rundar-afrika` | 1488 | <https://www.wikidata.org/wiki/Q130377> | Andra källan är en person eller ett ämne, ingen höjning | Personposten har födelse- och dödsår, inget om rundningen 1488. |
| `batavia-forliser` | 1629 | <https://www.wikidata.org/wiki/Q810735> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget datum för förlisningen. |
| `berlinmurens-fall` | 1989 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `bonderna-i-merimde` | -4799 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `boplatsen-carbuna-negrub` | -4679 | – | Ingen andra källa hittades, ingen höjning | Ingen Wikidatapost (källan är inte Wikipedia). |
| `borobudur-byggs` | 780 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `borskraschen-1929` | 1929 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `broad-street-kolera-1854` | 1854 | <https://www.wikidata.org/wiki/Q2035019> | Höjd till `two-sources` | Startdatum 1854-08-31, koordinat i Soho (samma punkt). |
| `cahokia` | 1050 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `caral` | -2599 | <https://www.wikidata.org/wiki/Q219279> | Höjd till `two-sources` | Startår 26:e århundradet f.Kr. (precision århundrade), koordinat samma punkt. |
| `cervantes-dor` | 1616 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `champollion-laser-hieroglyferna` | 1822 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `cheopspyramiden` | -2599 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `cherokeeskriften` | 1821 | <https://www.wikidata.org/wiki/Q26549> | Plats saknas, ingen höjning | År 1821 stämmer; ingen plats. |
| `columbus` | 1492 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `darwin-fods` | 1809 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `diamantsutran-trycks` | 868 | <https://www.wikidata.org/wiki/Q494235> | Plats saknas, ingen höjning | År 868 stämmer; ingen plats. |
| `dingon-nar-australien` | -1397 | <https://www.wikidata.org/wiki/Q38584> | Andra källan är en person eller ett ämne, ingen höjning | Artposten anger ett geologiskt startår, inte fynden i Australien. |
| `duyfken-nar-australien` | 1606 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `eiffeltornet` | 1889 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `encyclopedien-ges-ut` | 1751 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `enkapune-ya-muto-parlor` | -37999 | <https://www.wikidata.org/wiki/Q4532001> | Källorna skiljer sig (note), ingen höjning | Wikidata saknar årtal och anger koordinaten 0,65° N, 36,05° E, cirka 165 km norr om händelsens punkt (0,83° S, 36,15° E, samma som Wikipedia). Anteckningen säger det nu öppet. Ny källa `wd-q4532001`. |
| `eratosthenes-mater-jordens-omkrets` | -239 | <https://www.wikidata.org/wiki/Q43182> | Andra källan är en person eller ett ämne, ingen höjning | Personposten (dödsort Alexandria); inget årtal för mätningen. |
| `fibonaccis-liber-abaci` | 1202 | <https://www.wikidata.org/wiki/Q2044496> | Plats saknas, ingen höjning | År 1202 stämmer; bara land (Italien). |
| `forsta-flottan-sydney` | 1788 | <https://www.wikidata.org/wiki/Q1419429> | Andra källan gäller något annat, ingen höjning | Wikidata anger 1787 (avfärden), inte ankomsten 1788; ingen koordinat. |
| `fotbolls-vm-1930` | 1930 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `fotbolls-vm-2010` | 2010 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `freden-i-nystad` | 1721 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `galileo-sidereus-nuncius` | 1610 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `ghanas-sjalvstandighet` | 1957 | <https://www.wikidata.org/wiki/Q503623> | Höjd till `two-sources` | Guldkustkolonin upplöst 1957, koordinat i Accra (2 km). Ny källa `wd-q503623`. |
| `gutenberg` | 1440 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `hammurabis-lagar` | -1752 | <https://www.wikidata.org/wiki/Q93304> | Höjd till `two-sources` | Publiceringsår 1751 f.Kr. i Wikidata (händelsen: omkring 1753 f.Kr., precision decennium), publiceringsort Babylon, samma punkt. |
| `hangul-skapas` | 1443 | <https://www.wikidata.org/wiki/Q8222> | Plats saknas, ingen höjning | År 1443 stämmer; bara land (Korea). |
| `hans-egede-kommer-till-gronland` | 1721 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `harvard` | 1636 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `hatepeutbrottet` | 232 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `hatshepsuts-expedition-till-punt` | -1470 | <https://www.wikidata.org/wiki/Q129234> | Andra källan är en person eller ett ämne, ingen höjning | Personposten; inget årtal för expeditionen. |
| `hawaiis-monarki-stortas` | 1893 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `herero-och-nama-folkmordet` | 1904 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `hieroglyferna-i-egypten` | -3399 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `ibn-battuta-resa` | 1325 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `ieyasu-dor` | 1616 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `ife-huvudet` | 1300 | <https://www.wikidata.org/wiki/Q15409979> | Årtal saknas i andra källan, ingen höjning | Koordinat och fyndort Ife stämmer; inget årtal. |
| `independence-i-kulturen` | -2399 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `jamestown-1607` | 1607 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `jenners-vaccin` | 1796 | <https://www.wikidata.org/wiki/Q40852> | Andra källan är en person eller ett ämne, ingen höjning | Personposten (Berkeley stämmer); inget datum för vaccinationen. |
| `jikji` | 1377 | <https://www.wikidata.org/wiki/Q494611> | Höjd till `two-sources` | Tillkomst och publicering juli 1377, publiceringsort Heungdeoks tempelplats, samma punkt. |
| `kabuki-borjar-1603` | 1603 | <https://www.wikidata.org/wiki/Q199701> | Plats saknas, ingen höjning | År 1603 stämmer; bara land (Japan), händelsen anger Kyoto. |
| `kakao-hos-mokaya` | -1899 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `karl-den-store-krons` | 800 | <https://www.wikidata.org/wiki/Q3044> | Andra källan är en person eller ett ämne, ingen höjning | Personposten; inget datum för kröningen. |
| `karthago-grundas` | -813 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `keelingkurvan` | 1958 | <https://www.wikidata.org/wiki/Q224858> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `kilskriften` | -3299 | – | Höjs i #4380, inte här | Ändras på grenen för #4312 (förhistoria). |
| `kleopatra` | -68 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `kolera-i-kopenhamn-1853` | 1853 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `konfucius` | -550 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `kongofristaten` | 1885 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `konstantinopels-fall` | 1453 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `kuwae-utbrottet` | 1452 | <https://www.wikidata.org/wiki/Q1783754> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal för utbrottet. |
| `lacaille-kartlagger-sodra-himlen-vid-kap` | 1751 | <https://www.wikidata.org/wiki/Q202703> | Andra källan är en person eller ett ämne, ingen höjning | Personposten; inget om vistelsen vid Kap. |
| `lalibelas-klippkyrkor` | 1181 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lanse-aux-meadows` | 1021 | <https://www.wikidata.org/wiki/Q189113> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `lapitafolket-nar-tonga` | -887 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lascaux` | -19999 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lattes-chacaltaya-1947` | 1947 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lebombobenet` | -40999 | <https://www.wikidata.org/wiki/Q581731> | Inget entydigt svar, ingen höjning | Två värden för tillkomst: 41 000 f.Kr. (stämmer med händelsens början) och 42 200 f.Kr. (cirka 44 000 år sedan, stämmer inte). Fyndort Border Cave. |
| `lei-aurea-1888` | 1888 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lejonmanniskan` | -38999 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lincoln-fods` | 1809 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `linear-b-tydd` | 1952 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `lomekwi-stenverktyg-3-3-miljoner-ar` | -3299999 | <https://www.wikidata.org/wiki/Q19833854> | Årtal saknas i andra källan, ingen höjning | Koordinat 12 km bort; inget årtal. |
| `machu-picchu` | 1450 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `magna-carta` | 1215 | <https://www.wikidata.org/wiki/Q12519> | Plats saknas, ingen höjning | Datum 1215-06-22 i Wikidata mot 15 juni i händelsen; skillnaden är sju dagar, som mellan juliansk och gregoriansk kalender. Bara land (England), ingen ort. |
| `mammutar-wrangel` | -2999 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `mammutkalven-ljuba` | -40050 | <https://www.wikidata.org/wiki/Q125027> | Årtal saknas i andra källan, ingen höjning | Fyndort Jamalhalvön stämmer; inget årtal. |
| `mansa-musa-kairo` | 1324 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `massblekning-stora-barriarrevet-2016` | 2016 | <https://www.wikidata.org/wiki/Q7343> | Årtal saknas i andra källan, ingen höjning | Posten gäller revet; ingen uppgift om blekningen 2016. |
| `mayaskriften-tydd` | 1952 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `meijirestaurationen` | 1868 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `mesa-verdes-klippbostader` | 1190 | <https://www.wikidata.org/wiki/Q2979068> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `ming` | 1368 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `moafaglarna-dor-ut` | 1300 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `moai-rapa-nui` | 1250 | <https://www.wikidata.org/wiki/Q20350> | Höjd till `two-sources` | Tillkomst 1200-talet (precision århundrade), plats Påskön (4 km). |
| `mohenjo-daro` | -2499 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `moresnet-blir-belgiskt` | 1920 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `nan-madol-byggs` | 1180 | <https://www.wikidata.org/wiki/Q846967> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget byggår. |
| `newton-kalkyl` | 1664 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `nintendo` | 1889 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `obama-valjs-till-president` | 2008 | <https://www.wikidata.org/wiki/Q45578> | Höjd till `two-sources` | Datum 2008-11-04, land USA (händelsens plats har precisionen land). |
| `ohalo-ii-odlingsforsok` | -21050 | <https://www.wikidata.org/wiki/Q1517652> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `olympiska-spelen` | -775 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `ortoiroiderna-nar-antillerna` | -1999 | <https://www.wikidata.org/wiki/Q601260> | Årtal saknas i andra källan, ingen höjning | Posten gäller folket; inget årtal eller plats. |
| `osmanska-riket` | 1299 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `oxford` | 1096 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `parisavtalet` | 2015 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `paso-de-la-amada-bollplan` | -1399 | <https://www.wikidata.org/wiki/Q2309062> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `penicillinet-upptacks` | 1928 | <https://www.wikidata.org/wiki/Q3042914> | Årtal saknas i andra källan, ingen höjning | Posten gäller penicillinets historia; inget årtal eller plats. |
| `polynesier-nar-aotearoa` | 1250 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `polynesier-nar-hawaii` | 940 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `potatisen-tams` | -7999 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `poverty-point` | -1699 | <https://www.wikidata.org/wiki/Q964745> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `sagan-om-genji` | 1000 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `samoa-hoppar-over-en-dag-2011` | 2011 | <https://www.wikidata.org/wiki/Q4127134> | Årtal saknas i andra källan, ingen höjning | Posten gäller tidszonen; inget datum för bytet. |
| `saqqaqkulturen` | -2499 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `selam-dikika` | -3299999 | <https://www.wikidata.org/wiki/Q1473215> | Årtal saknas i andra källan, ingen höjning | Inget årtal och ingen koordinat. |
| `shakespeare-dor` | 1616 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `sirleaf-valjs-i-liberia` | 2005 | – | Höjs i #4373, inte här | Ändras på grenen för #4311 (Afrika och Asien). |
| `sista-giljotinen` | 1977 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `smittkoppor-sydney-1789` | 1789 | <https://www.wikidata.org/wiki/Q109535969> | Årtal saknas i andra källan, ingen höjning | Posten gäller hela Australien; inget datum för 1789. |
| `smittkoppor-utrotas` | 1977 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `sokrates` | -469 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `spanska-erovringen-av-aztekriket` | 1519 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `sputnik` | 1957 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `star-wars` | 1977 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `stockholm-namns-1252` | 1252 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `stonehenge` | -3099 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `stora-buddha-i-kamakura` | 1252 | – | Höjs i #4373, inte här | Ändras på grenen för #4311 (Afrika och Asien). |
| `stora-mosken-i-djenne` | 1200 | <https://www.wikidata.org/wiki/Q683632> | Andra källan gäller något annat, ingen höjning | Wikidata gäller dagens moské (1906–1907), inte den första moskén. Koordinat samma punkt. |
| `stora-zimbabwe` | 1201 | <https://www.wikidata.org/wiki/Q209217> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `stormningen-av-bastiljen` | 1789 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `suezkanalen-oppnas` | 1869 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `sydafrikas-forsta-fria-val` | 1994 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `sydsudan-blir-sjalvstandigt` | 2011 | – | Höjs i #4373, inte här | Ändras på grenen för #4311 (Afrika och Asien). |
| `tainofolk-nar-bahamas` | 500 | <https://www.wikidata.org/wiki/Q1289481> | Årtal saknas i andra källan, ingen höjning | Posten gäller folket; inget årtal eller plats. |
| `taj-mahal` | 1632 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `telefonen` | 1876 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `telegraflinjen-genom-australien` | 1872 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `tenochtitlan` | 1325 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `teotihuacan-solpyramiden` | 200 | <https://www.wikidata.org/wiki/Q29238> | Årtal saknas i andra källan, ingen höjning | Koordinat samma punkt; inget årtal. |
| `terrakottaarmen` | -245 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `texas-sjalvstandighet` | 1836 | <https://www.wikidata.org/wiki/Q1186774> | Plats saknas, ingen höjning | År 1836 stämmer; bara land (Republiken Texas). |
| `tonfisk-i-jerimalai` | -40050 | – | Ingen andra källa hittades, ingen höjning | Ingen Wikidatapost hittades via källsidan. |
| `torressundsoarna-befolkas` | -1999 | <https://www.wikidata.org/wiki/Q2588711> | Andra källan är en person eller ett ämne, ingen höjning | Posten om Australiens förhistoria saknar årtal och plats för öarna. |
| `vasa-sjunker` | 1628 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `venus-fran-willendorf` | -27999 | – | Höjs i #4380, inte här | Ändras på grenen för #4312 (förhistoria). |
| `visdomens-hus-bagdad` | 754 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `white-sands-fotspar` | -21499 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `wright` | 1903 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `www` | 1989 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `xianrendong-keramik` | -17999 | – | Redan oense (befintlig note), ingen höjning | Händelsen har redan en anteckning om att källorna skiljer sig. |
| `yukawas-mesonteori` | 1935 | – | Redan `two-sources` | Kontrollerad tidigare; båda källorna står i `sources`. |
| `zheng-hes-resor` | 1405 | <https://www.wikidata.org/wiki/Q7333> | Andra källan är en person eller ett ämne, ingen höjning | Personposten; inga årtal för resorna. |
