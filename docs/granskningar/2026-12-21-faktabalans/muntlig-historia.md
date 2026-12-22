# Muntlig historia som källa (#4308, K11)

Genomgång 2026-12-21 av hur muntlig historia redovisas som källa i dag, och hur en öppet publicerad muntlig tradition ska redovisas med de fält som redan finns. Underlag: [rapport.md](rapport.md) (K11) och [antropolog.md](antropolog.md). Ingen ny datamodell och inga nya fält.

## Läget i dag

- **Källregistret har inget typfält.** En post i `data/sources.json` har bara `id`, `title`, `url`, `license`, `checked` och valfritt `note` (`schemas/source.schema.json`). Inget av dem säger att en källa är muntlig.
- **Händelserna nämner muntlig tradition, men pekar inte på den.** 44 händelser i `data/handelser/` har orden "muntlig" eller "enligt traditionen" i `summary` eller `note` (rapporten räknade 37 med en snävare sökning). Ingen av dem har den utgivna traditionen själv i `sources`; de flesta bygger på Wikipedia som återger den, till exempel `mutapariket` (shona), `kurukan-fuga-1235` (Sundiataeposet), `niutao-slar-tillbaka-krigare-fran-tonga` och `pinjarramassakern`.
- **Mönstret i texten är redan bra.** Traditionen ramas in med vems tradition det är ("Enligt shonafolkets muntliga tradition …"), och när den skiljer sig från skriftliga källor eller arkeologi står det i en `note` med `kind: "disagreement"` (som i `mutapariket` och `kurukan-fuga-1235`).
- **Exempel på en utgiven tradition som källa finns:** `rink-1875-tales-eskimo` (Hinrich Rink 1875, public domain) och `dedenbach-huarochiri-traditions`. De är få.
- **`sensitivity` finns bara på religionernas kort** (`open` eller `restricted-sources-only`, docs/datamodell.md). Händelser har inget sådant fält. Principen "bara öppet publicerat, ingen text om hemligt eller heligt material" tillämpas därför för hand på händelser.

## Så redovisas en öppet publicerad muntlig tradition med befintliga fält

1. **En egen post i `sources.json` för den utgivna traditionen**, inte bara för den sekundärkälla som återger den.
   - `title` börjar med `Muntlig tradition (<folk>):` och säger vem som berättade, när och var den gavs ut, till exempel `Muntlig tradition (tlingit): Cowee, huvudhövding för Auk-tlingit, berättade 1886 …; nedskriven av G. T. Emmons …, American Anthropologist 13 (1911)`.
   - `url` pekar på utgåvan som öppnades (Internet Archive, PMC, en myndighets sida).
   - `license` som vanligt: bara public domain, CC0 eller CC BY för text vi stödjer oss på. En NC-utgåva (till exempel Te Ara, CC BY-NC) får bara länkas för att kontrollera år och plats.
   - `note` säger vad som öppnades, vem traditionen tillhör, och vilka av folkets egna öppna riktlinjer som kontrollerades (till exempel att Sealaska Heritage Institute säger att klanerna äger sina berättelser och att ägarskapet ska anges).
2. **Minst en annan källa bredvid**: arkeologi, geologi, Wikidata eller en skriftlig källa. Traditionen ensam räcker inte för årtal och plats.
3. **I `summary`**: säg vems tradition det är och att det är en berättelse ("Hundra år senare berättade tlingithövdingen Cowee …"). Återge bara huvuddragen med egna ord, aldrig hela berättelsen.
4. **I `note`**:
   - Skiljer sig traditionen från den andra källan (år, antal döda, vad som hände): `kind: "disagreement"`, rubriken "Källorna skiljer sig" på alla fem språk, och båda versionerna skrivs ut. Nivån stannar på `source-checked`.
   - Stämmer de: `kind: "sources"` och en kort förklaring av hur traditionen fördes vidare och hur den daterades (till exempel med en dagbok).
   - Saknar traditionen år: säg det, och säg vilken källa årtalet kommer från.
5. **`review`** högst `source-checked` för agenter, som för allt annat.
6. **Folkets öppna riktlinjer** kontrolleras när de finns (AIATSIS Code of Ethics för aboriginska och Torres Strait-frågor, en stams eller ett kulturarvsinstituts publicerade policy). Hittas ingen står det i källans `note`.

## Rekommendationer till DasKrokodil (inget byggt)

- **Ett valfritt fält `kind` på källposter** (till exempel `oral-tradition`, `archaeology`, `written`) skulle göra det möjligt att räkna och visa muntliga källor i Om källorna i stället för att söka i titlar. Det är en ändring av datamodellen och kräver beslut.
- **`sensitivity` på händelser**, med samma värden som på religionernas kort, skulle göra principen synlig i faktarutan. Också det kräver beslut.
- Fram till dess räcker prefixet `Muntlig tradition (<folk>):` i `title`, som går att söka på.

## Omgången i #4308

Fem nya händelser, alla `source-checked`, ingen krig (kategorierna: katastrofer 3, upptäckter 1, civilisationer 1). Varje händelse har en utgiven muntlig tradition och minst en annan källa.

| Händelse | År | Världsdel | Muntlig källa | Andra källan | Not |
|---|---|---|---|---|---|
| `jordbavningen-i-kaskadiazonen-1700` | 1700 | Nordamerika | Makahs berättelse om floden från havet (Swan 1870) | USGS PP 1707 (japanska skrifter, geologi) | disagreement |
| `tlingit-moter-la-perouse-i-lituya-bay-1786` | 1786 | Nordamerika | Cowees berättelse (Emmons 1911) | La Pérouses dagbok (1798), Wikipedia | sources |
| `keonehelelei-kilauea-1790` | 1790 | Oceanien | Lymans lista 1857 och Hawaiis berättelser (NPS), Ellis 1827 | NPS om geologi och arkeologi, Wikipedia | disagreement |
| `egba-grundar-abeokuta` | ca 1830 | Afrika | Samuel Johnson, The History of the Yorubas (1921) | Encyclopædia Britannica 1911, Wikipedia | disagreement |
| `smong-tsunamin-vid-simeulue-1907` | 1907 | Asien | Intervjuer och nandong smong (Sutton m.fl. 2020, CC BY) | Wikipedia (Martin m.fl. 2019, Kanamori m.fl. 2010) | disagreement |

**Granskning som historiker och antropolog:**

- Folket är subjekt i alla fem: makah och tlingit berättar, hawaiianer räknar tid efter utbrottet, egba grundar en stad, simeulueborna gör en berättelse som räddar liv.
- Ingen text om hemligt eller heligt material. Keōuas offer vid Pele-templet (NPS) och tlingits tro på Yehlh (Emmons) tas inte med; bara att förfäderna först tog skeppen för stora fåglar, som Cowee själv berättade det.
- Begränsning: tre av traditionerna är nedskrivna av utomstående (Swan, Emmons, Ellis, Lyman) efter vad folket berättade. Johnson var själv yoruba, och simeulueborna intervjuades av forskare 2016–2017. Det står i källornas `note`.
- Traditionerna anger sällan år. Kaskadia och Lituya dateras med skriftliga källor (japanska skrifter, La Pérouses dagbok); Abeokuta och Keonehelelei har två år (1825/1830 och 1789/1790).
- Europa och Sydamerika saknas i omgången. Johan Turis Muitalus sámiid birra (1910) prövades, men ingen öppen skanning av utgåvan hittades (Internet Archive, Nasjonalbiblioteket, Commons). Irlands Night of the Big Wind (1839) prövades, men dúchas.ie stoppade hämtningen. Te Horeta Te Taniwhas berättelse om Cook 1769 (John White, band 5) gick inte att nå: NZETC stoppade och bandet saknas i Internet Archive. Ingen aboriginsk händelse lades till, och AIATSIS sida svarade 403.

**Fel i befintliga händelser:** inga hittades. Wikipedias artikel om La Pérouses expedition skriver att "a barge and two longboats" gick förlorade; La Pérouses dagbok och Emmons säger två båtar, och händelsen följer dagboken.

**Platskortet Alaska:** med Lituya Bay får kortet tio synliga händelser, och då kräver `tests/viktiga-platser.test.mjs` ett pausurval. Alaska fick `localStops` med de nio händelser som kortet pausade vid förut, så uppspelningen beter sig som tidigare.
