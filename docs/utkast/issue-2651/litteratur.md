# Litteratur: kandidatlista och urval (#3707, del av #2651, #104)

**Status:** URVALET BESLUTAT PÅ DELEGERAT OK (nattkörningen, #3805): DasKrokodil 2026-12-15, rekommendationen följdes. Se [beslutet](../../beslut/2026-12-18-urval-litteratur-delegerat.md). Inget är skrivet i `data/` av den här filen; batchen byggs i #2653.

## Kortfattat

- **15 kandidater plus 3 reserver, verk och inte personer.** Varje rad har en källa som öppnades 2026-12-18 (engelska Wikipedia, sidan hämtad direkt från molnet). Wikipedia är sekundärkälla; bygget letar en andra källa där det går och lämnar annars raden på `source-checked` med en källa.
- **Kvoten uppfylls:** Europa 3 (högst 5), Asien 5 (minst 3), Afrika 3 (minst 3), Amerika 3 (minst 2), Oceanien 1 (minst 1). **Före 1500:** åtta av femton (kravet är minst fem).
- **Dubbletter:** jämfört mot `data/events.json` 2026-12-18. Redan i repot finns bland annat *Sagan om Genji*, Huarochirí-manuskriptet, Lu Xuns *En galnings dagbok*, Agricolas ABC-bok, Dresdenkodexen, Nag Hammadi-biblioteket och personposterna för Dante och Shakespeare. Ingen av kandidaterna nedan finns där.
- **Bara dateringar som sidan ger.** Där sidan anger ett spann ligger posten på spannet, och osäkerheten skrivs öppet. Platser som sidan inte anger läggs på landnivå.
- **Inga bilder, inga koordinater och inga Wikidata-id i listan.** De hämtas ur källsidor i bygget.

## Kandidater (15)

Årsräkningen är astronomisk (`0` = 1 f.Kr., *N f.Kr.* → `1 − N`). "Vad källan säger" är min egen korta sammanfattning, ingen text är kopierad.

| Nr | Kandidat | År | Plats enligt källan | Världsdel | Vad källan säger | Källa | Osäkerhet |
|---:|---|---|---|---|---|---|---|
| L1 | *Gilgamesheposet*, äldsta bevarade versionen | 1700-talet f.Kr. (−1799/−1700) | Mesopotamien (Gilgamesh är kung av Uruk) | Asien | Världens äldsta bevarade berättande litteratur; fem sumeriska dikter (några kanske från cirka 2100 f.Kr.) blev ett samlat epos på akkadiska. Den äldsta bevarade samlade versionen är den "gammalbabyloniska" från 1700-talet f.Kr. | [Epic of Gilgamesh](https://en.wikipedia.org/wiki/Epic_of_Gilgamesh) | äldre delar "kanske"; bara få tavlor bevarade |
| L2 | *Shijing*, Odernas bok | 1000- till 600-talet f.Kr. (−1099/−600) | Kina (landnivå) | Asien | Äldsta bevarade kinesiska diktsamlingen, 305 dikter från 1000- till 600-talet f.Kr., mestadels från västra Zhou (1046–771 f.Kr.). | [Classic of Poetry](https://en.wikipedia.org/wiki/Classic_of_Poetry) | spann; sista avsnittet "sent" |
| L3 | *Iliaden* | slutet av 700- till början av 600-talet f.Kr. (−749/−650) | Grekland (landnivå) | Europa | Ett av två stora bevarade grekiska epos, tillskrivet Homeros; skrevs "någon gång mellan slutet av 700- och början av 600-talet". Författarskap och tillkomst är omdebatterade (den homeriska frågan). | [Iliad](https://en.wikipedia.org/wiki/Iliad) | spann; författarskap omstritt |
| L4 | *Mahabharata* | cirka 300-talet f.Kr.–300-talet e.Kr. (−299/300) | Indien (landnivå) | Asien | Ett av två stora sanskritepos; den största delen sammanställdes sannolikt mellan 300-talet f.Kr. och 300-talet e.Kr., de äldsta bevarade delarna är inte mycket äldre än cirka 400 f.Kr. Slutlig form under tidig Guptatid (cirka 300-talet). | [Mahabharata](https://en.wikipedia.org/wiki/Mahabharata) | stort spann; författaren Vyasa är traditionens |
| L5 | *Historien om Sinuhe* | efter 1971 f.Kr. (−1970) | Egypten (landnivå) | Afrika | Forntida egyptisk berättelse, sannolikt skriven i början av tolfte dynastin efter Amenemhat I:s död, "någon gång efter 1971 f.Kr."; känd från fler källor än någon annan egyptisk berättelse (minst fem papyrer och 30 ostraka). | [Story of Sinuhe](https://en.wikipedia.org/wiki/Story_of_Sinuhe) | bara en nedre gräns |
| L6 | *Shahnameh* | cirka 977–1010 | Iran (landnivå) | Asien | Persiska episka dikten "Kungaboken" av Ferdowsi, skriven cirka 977–1010; Irans nationalepos, omkring 50 000 verspar. | [Shahnameh](https://en.wikipedia.org/wiki/Shahnameh) | "cirka" |
| L7 | *Beowulf*-handskriften | 975–1025 | England (landnivå) | Europa | Fornengelskt hjältedikt på 3 182 rader i Nowell Codex. Bara handskriften kan dateras säkert (975–1025); diktens tillkomst är omstridd. | [Beowulf](https://en.wikipedia.org/wiki/Beowulf) | tillkomsttiden omstridd, bara handskriften säker |
| L8 | *Kebra Nagast* | 1300-talet | Aksum, Etiopien | Afrika | Etiopiens nationalepos på ge'ez, skrivet av Nebure Id Yeshaq av Aksum; den bevarade formen är minst 700 år gammal. Berättar att kungaätten härstammar från Salomo och Sabas drottning. | [Kebra Nagast](https://en.wikipedia.org/wiki/Kebra_Nagast) | "1300-talet"; berättelserna skapades troligen för att legitimera dynastin |
| L9 | *Popol Vuh* skrivs ned | cirka 1550 | Guatemala (landnivå) | Amerika | K'iche'-folkets skapelsemyt och historia; bevarades muntligt "till omkring 1550" då den tecknades ned. Francisco Ximénez kopierade och översatte den på 1700-talet. | [Popol Vuh](https://en.wikipedia.org/wiki/Popol_Vuh) | "omkring 1550" |
| L10 | *Don Quijote*, del I | 1605 | Spanien (landnivå) | Europa | Romanen av Cervantes utkom i två delar, 1605 och 1615, och kallas den första moderna romanen. | [Don Quixote](https://en.wikipedia.org/wiki/Don_Quixote) | plats på landnivå |
| L11 | *Drömmen om röda gemaket* trycks | 1791–1792 | Kina (landnivå) | Asien | Cao Xueqin började skriva romanen på 1740-talet och dog 1763 eller 1764; handskrivna kopior cirkulerade tills Gao E och Cheng Weiyuan gav ut de första tryckta upplagorna 1791–1792 med 40 tillagda kapitel. | [Dream of the Red Chamber](https://en.wikipedia.org/wiki/Dream_of_the_Red_Chamber) | Caos dödsår osäkert |
| L12 | *Martín Fierro* | 1872 (del I), 1879 (del II) | Argentina (landnivå) | Amerika | Nationalepos av José Hernández, 2 316 rader; utkom i två delar. Gauchodiktningens höjdpunkt och en grundsten i argentinsk identitet. | [Martín Fierro](https://en.wikipedia.org/wiki/Mart%C3%ADn_Fierro) | plats på landnivå |
| L13 | *Allt går sönder* | 17 juni 1958 | Nigeria, utgiven i London | Afrika | Chinua Achebes debutroman, skriven när han arbetade vid Nigerian Broadcasting Corporation och först utgiven av Heinemann i London. | [Things Fall Apart](https://en.wikipedia.org/wiki/Things_Fall_Apart) | utgivningsorten är London, handlingen i Nigeria |
| L14 | *Hundra år av ensamhet* | maj 1967 | Buenos Aires, Argentina | Amerika | García Márquez roman utkom i maj 1967 hos Editorial Sudamericana i Buenos Aires; översatt till 46 språk och såld i över 50 miljoner ex. | [One Hundred Years of Solitude](https://en.wikipedia.org/wiki/One_Hundred_Years_of_Solitude) | inga |
| L15 | *We Are Going* | 1964 | Australien (landnivå) | Oceanien | Oodgeroo Noonuccals (då Kath Walker) första diktsamling, 29 dikter, utgiven av Jacaranda Press 1964. | [We Are Going](https://en.wikipedia.org/wiki/We_Are_Going) | sidan kallar den hennes första diktsamling; "först av en aboriginsk författare" är inte belagt här |

**Fördelning:** Europa L3, L7, L10 (3), Asien L1, L2, L4, L6, L11 (5), Afrika L5, L8, L13 (3), Amerika L9, L12, L14 (3), Oceanien L15 (1). **Före 1500:** L1–L8 (åtta av femton; kravet är minst fem).

## Reserver (3)

| Nr | Kandidat | År | Världsdel | Anmärkning |
|---:|---|---|---|---|
| L16 | *Tusen och en natt* | samlades under den islamiska guldåldern | Asien | Saknar kanonisk text och exakt datering; sidan ger bara att sagorna samlades under många sekler. |
| L17 | *Sundiata-eposet* | 1200-talet (tradition) | Afrika | Sidan gav 404 när jag öppnade den; ingen ersättningssida är öppnad. Kan ersätta L5 eller L8 om de faller. |
| L18 | *Odysséen* | samma spann som Iliaden | Europa | Samma sida (Iliaden) nämner den; ingen egen sida öppnad. |

## Begränsningar

- **Bara en källa per rad.** Den andra källan görs i bygget (#2653).
- **Wikipedia är sekundärkälla.** Bygget öppnar bibliotekets eller museets egen sida där det går.
- Flera äldre verk har stora osäkerhetsspann (L1, L2, L4, L5); spannet skrivs öppet i `note` i stället för ett påhittat årtal.

## Frågor till DasKrokodil och beslutet

Beslutat på delegerat ok i [beslutet 2026-12-18](../../beslut/2026-12-18-urval-litteratur-delegerat.md); rekommendationerna följdes.
