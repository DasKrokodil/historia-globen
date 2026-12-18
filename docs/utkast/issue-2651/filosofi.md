# Filosofi: kandidatlista och urval (#3709, del av #2651, #459)

**Status:** URVALET BESLUTAT PÅ DELEGERAT OK (nattkörningen, #3805): DasKrokodil 2026-12-15, rekommendationen följdes. Se [beslutet](../../beslut/2026-12-18-urval-filosofi-delegerat.md). Inget är skrivet i `data/` av den här filen; batchen byggs i #3713.

## Kortfattat

- **15 kandidater plus 6 reserver.** Varje rad har en källa som öppnades 2026-12-18 (engelska Wikipedia, sidan hämtad direkt från molnet). Wikipedia är sekundärkälla; bygget (#3713) letar en andra källa där det går och lämnar annars raden på `source-checked` med en källa.
- **Kvoten uppfylls:** Europa 4 (högst 5), Asien 5 (minst 3), Afrika 3 (minst 3), Amerika 2 (minst 2), Oceanien 1 (minst 1). **Före 1500:** åtta av femton (kravet är minst fem, en tredjedel).
- **Dubbletter:** jämfört mot `data/events.json` 2026-12-18. Redan i repot finns `ibn-khalduns-muqaddima`, `augustinus-skriver-bekannelser`, `hatata-1668`, `kant-vad-ar-upplysning`, `zenon-fran-kition` och personposterna för Platon, Konfucius, Avicenna, Ibn Khaldun, Descartes och Kant. De är därför **inte** med som kandidater. Akademin (F1) är en institution, inte personposten om Platon.
- **Bara dateringar som sidan ger.** Där sidan inte anger år eller plats ligger posten på spann eller landnivå, och osäkerheten skrivs öppet. Därför utgår bland andra *Fanons Jordens fördömda* (1961, plats anges inte på sidan) och Avicennas *Healing* (plats anges inte), som ligger som reserver.
- **Inga bilder, inga koordinater och inga Wikidata-id i listan.** De hämtas ur källsidor i bygget.

## Kandidater (15)

Årsräkningen är astronomisk (`0` = 1 f.Kr., *N f.Kr.* → `1 − N`). "Vad källan säger" är min egen korta sammanfattning, ingen text är kopierad.

| Nr | Kandidat | År | Plats enligt källan | Världsdel | Vad källan säger | Källa | Osäkerhet |
|---:|---|---|---|---|---|---|---|
| F1 | Platon grundar Akademin | cirka 387 f.Kr. (−386) | Aten | Europa | Skolan grundades av Platon cirka 387 f.Kr.; Aristoteles studerade där i tjugo år (367–347 f.Kr.) och skolan bestod till efter Filon av Larissas död 83 f.Kr. | [Platonic Academy](https://en.wikipedia.org/wiki/Platonic_Academy) | "cirka" |
| F2 | Descartes ger ut *Avhandling om metoden* | 1637 | Leiden | Europa | Filosofisk och självbiografisk avhandling, först utgiven i Leiden 1637; inledning till tre vetenskapliga skrifter. | [Discourse on the Method](https://en.wikipedia.org/wiki/Discourse_on_the_Method) | inga |
| F3 | Césaire använder ordet "négritude" | maj–juni 1935 | Paris | Europa | I tredje numret av studenttidskriften *L'Étudiant noir*, som Césaire, Senghor och Damas startade i Paris, används ordet i dess nuvarande mening. | [Négritude](https://en.wikipedia.org/wiki/N%C3%A9gritude) | inga |
| F4 | Amo disputerar i Wittenberg | 1734 | Wittenberg | Europa | Anton Wilhelm Amo från Axim (nuvarande Ghana) tog doktorsexamen i filosofi i Wittenberg 1734 med en avhandling om sinnets frånvaro av förnimmelse. | [Anton Wilhelm Amo](https://en.wikipedia.org/wiki/Anton_Wilhelm_Amo) | inga |
| F5 | Upanishaderna växer fram | cirka 600–300 f.Kr. (−599/−299) | Indien (landnivå) | Asien | Äldre texter komponerade under lång tid; "exakta årtal är omöjliga", forskare anger bara spann. | [Upanishads](https://en.wikipedia.org/wiki/Upanishads) | stort spann, anges öppet |
| F6 | Daodejing | cirka 400–300 f.Kr. (−399/−299) | Kina (landnivå) | Asien | Går att spåra till 300-/400-talet f.Kr.; författarskap och datering omstridda, flera tidiga versioner bevarade. | [Tao Te Ching](https://en.wikipedia.org/wiki/Tao_Te_Ching) | författarskap och datering omstridda |
| F7 | Nāgārjuna skriver *Mūlamadhyamakakārikā* | cirka 150 | Indien (landnivå) | Asien | Grundtexten för madhyamaka-skolan; Nāgārjuna levde "någon gång under 200- eller 300-talet", så 150 är ungefärligt. | [Mūlamadhyamakakārikā](https://en.wikipedia.org/wiki/M%C5%ABlamadhyamakak%C4%81rik%C4%81) | stort "cirka", källorna skiljer sig |
| F8 | al-Ghazali skriver *Filosofernas inkoherens* | 1000-talet, efter 1091 | Bagdad | Asien | Skrevs under hans tid som professor vid Nizamiyya i Bagdad, dit han kom i juli 1091; angriper Avicennas skola. | [The Incoherence of the Philosophers](https://en.wikipedia.org/wiki/The_Incoherence_of_the_Philosophers) | exakt år anges inte |
| F9 | Nishida ger ut *Studie av det goda* | 1911 | Japan (landnivå) | Asien | Hans första bok; sidan kallar den ett mästerverk och första verket av en japan som inte bara upprepade västerländska idéer. | [An Inquiry into the Good](https://en.wikipedia.org/wiki/An_Inquiry_into_the_Good) | plats på landnivå |
| F10 | Ptahhoteps lärdomar | Mellersta riket, cirka 2040–1782 f.Kr. (−2039/−1781) | Egypten (landnivå) | Afrika | Tillskrivs en vezir under Djedkare Isesi (femte dynastin) men anses vanligen ha komponerats under Mellersta riket; Prisse-papyrusen är från tolfte dynastin, funnen i Thebe 1847. | [The Maxims of Ptahhotep](https://en.wikipedia.org/wiki/The_Maxims_of_Ptahhotep), [Middle Kingdom](https://en.wikipedia.org/wiki/Middle_Kingdom_of_Egypt) | stort spann; textens ålder omdiskuterad |
| F11 | Shabakastenen reses i Memfis | slutet av 700-talet f.Kr. (−724/−699) | Memfis | Afrika | Reliefstenen restes i Ptahs tempel i Memfis; originaltexten dateras av olika forskare från första dynastin till Gamla riket. | [Shabaka Stone](https://en.wikipedia.org/wiki/Shabaka_Stone) | originaltextens ålder omstridd |
| F12 | Ahmad Baba skriver om slaveri | 1615 | Västra Sudan (Timbuktu, regionnivå) | Afrika | Den timbuktubaserade lärde diskuterade 1615 vem som lagligen kan förslavas; *Mi'raj al-Su'ud* vill reformera, inte avskaffa, den transsahariska slavhandeln. | [Ahmad Baba al-Timbukti](https://en.wikipedia.org/wiki/Ahmad_Baba_al-Timbukti) | plats anges inte exakt |
| F13 | Stora freden bland irokeserna | cirka 1102 (omstritt, upp till cirka 1190) | norra delen av USA/Kanada (landnivå) | Amerika | Haudenosaunee-förbundets muntliga konstitution, enligt sidan grundad cirka 1102; andra uppgifter ger sent 1100-tal. | [Great Law of Peace](https://en.wikipedia.org/wiki/Great_Law_of_Peace) | datering omstridd |
| F14 | Freire skriver *De förtrycktas pedagogik* | 1967–1968 | Chile (landnivå) | Amerika | Skriven på portugisiska 1967–1968, först utgiven på spanska 1968; grundtext inom kritisk pedagogik, baserad på hans arbete i Chile. | [Pedagogy of the Oppressed](https://en.wikipedia.org/wiki/Pedagogy_of_the_Oppressed) | plats på landnivå |
| F15 | Kumulipo, Hawaiis skapelsesdikt | nedtecknat på 1700-talet | Hawaii | Oceanien | Skapelsesdikten nedtecknades första gången på 1700-talet; trycktes 1889 av kung Kalākaua och översattes av Liliʻuokalani 1897. | [Kumulipo](https://en.wikipedia.org/wiki/Kumulipo) | exakt år saknas |

**Fördelning:** Europa F1–F4 (4), Asien F5–F9 (5), Afrika F10–F12 (3), Amerika F13–F14 (2), Oceanien F15 (1). **Före 1500:** F1, F5, F6, F7, F8, F10, F11, F13 (åtta av femton).

## Reserver (6)

| Nr | Kandidat | År | Världsdel | Anmärkning |
|---:|---|---|---|---|
| F16 | Kant ger ut *Kritik av det rena förnuftet* | 1781 | Europa | Sidan anger inte utgivningsort; Kant har redan personpost och "Vad är upplysning?". |
| F17 | Fanon: *Jordens fördömda* | 1961 | Afrika | Sidan anger inte plats; landnivå skulle vara en gissning. |
| F18 | Avicenna: *Healing* | påbörjad 1014, klar cirka 1020 | Asien | Sidan anger inte plats. Avicenna har redan personpost. |
| F19 | Analekterna | 475–221 f.Kr., slutform under Han | Asien | Mycket stort spann; Konfucius har redan personpost. |
| F20 | Mozi | 400-talet f.Kr. | Asien | Sidan säger att inget säkert är känt om honom. |
| F21 | Wang Yangming | 1472–1529 | Asien | Sidan ger livsdata men inget daterat filosofiskt verk. |

## Begränsningar

- **Bara en källa per rad.** Den andra källan görs i bygget (#3713).
- **Wikipedia är sekundärkälla.** Bygget öppnar universitetens eller bibliotekens egen sida där det går.
- *Muqaddima* och *Bekännelser* togs bort ur listan i förväg: de finns redan som händelser.

## Frågor till DasKrokodil och beslutet

Beslutat på delegerat ok i [beslutet 2026-12-18](../../beslut/2026-12-18-urval-filosofi-delegerat.md); rekommendationerna följdes.
