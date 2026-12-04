# Stickprov länder, historiker (nya händelser sedan v6.6.2)

Datum 2026-12-04. Underlag: ev_new_pr.txt (319 rader). Metod: händelsens `sources` i data/sources.json öppnades med WebFetch/WebSearch; årtal, plats, påståenden och siffror i `summary` jämfördes. Inga filer i repot ändrades (tools/tackning.py skrev en rapportfil, den raderades igen).

Granskade: 67 uppgifter (land: Kina 6, Indien 5, USA 6, Mexiko 4, Egypten 3, Rumänien 3, Bulgarien 3, Albanien 3, Nordmakedonien 3, Montenegro 3, Kroatien 3, Serbien 2, Slovenien 2, Portugal 4, Spanien 1, Bosnien 3, Västergötland 6, Lappland 2, Jämtland 2, Härjedalen 3). Ukraina: ingen händelse i listan (inga landskortsrader), alltså ej granskat. Spanien: bara en ny händelse i listan.

**Resultat:** Fel 2 (0,3 per tio granskade, under tröskeln på 1 per tio). Förbättring 8. Ej kontrollerat (hela eller delar) 9. Alla 67 är `source-checked`; i urvalet finns ingen `two-sources` (i hela listan 312 source-checked, 8 two-sources, ej granskade).

Mönster: (1) Wikidata-ensamma händelser (Rumänien, Bulgarien, Albanien, Nordmakedonien, Montenegro) har rätt årtal men mycket tunna `summary`; Wikidata importerar ur Wikipedia, så statusen `source-checked` är rimlig men inget mer. (2) UNESCO och loc.gov gick inte att öppna (403), så Portugal/Bosnien/Bulgarien/Albanien är delvis "ej kontrollerat mot angiven adress". (3) Codex-text avviker i två fall från källans formulering (Paradesi, Kiruna).

## Fel

| id | fil | Fel | Belägg | Förslag |
|---|---|---|---|---|
| paradesi-synagogan-i-kochi | 1500-1799 | Summary säger att paradesi-gemenskapen "mest bestod av äldre judar från Malabar och nyligen anlända sefardiska flyktingar". Källan säger det om Cochin-judarna som helhet; paradesi (vita) judar beskrivs som yngre ättlingar till sefarder från Spanien, Portugal och Nederländerna, malabariska judar är en annan grupp. | https://en.wikipedia.org/wiki/Paradesi_Synagogue (öppnad) | Skriv "för den paradesi-judiska gemenskapen, ättlingar till sefarder". Källan nämner också att ett avsnitt anger 1558 i stället för 1568: lägg till i `note` ("Källorna skiljer sig"). |
| kiruna-grundas-1900 | 1900-1945 | "LKAB:s platschef" för Hjalmar Lundbohm; källan kallar honom disponent (managing director). | https://sv.wikipedia.org/wiki/Kiruna (öppnad: "disponent", "räknas som grundare"); kiruna.se nämner inte honom | Byt till "disponent". |

## Förbättringar och ej kontrollerat

| id | fil | Observation | Kategori |
|---|---|---|---|
| carlisle-indian-industrial-school-1879 | 1800-1899 | "förbjöds sitt språk" står inte i den angivna Wikipedia-sidan (den säger bara att eleverna skulle lära sig engelska). Språkförbudet stöds av NPS och Britannica (sökträff), men dessa saknas i `sources`. | Förbättring: lägg till NPS-källa eller stryk |
| lagen-om-rostratt-1965 | 1946-1979 | 29,3 till 52,1 procent hittades först långt ned på sidan (bekräftat). | Ok |
| alaskakopet-1867 | 1800-1899 | Siffran 50 000 av cirka 60 000 stämmer, men sidan säger att bara cirka 10 500 stod under ryska bolagets styre; formuleringen "utanför rysk jurisdiktion" är korrekt. | Ok |
| slaget-vid-asle | 1-1499 | "en mil öster om Falköping": källan säger bara "nära Falköping". | Förbättring (minor) |
| klostret-i-curtea-de-arges, brukenthalmuseet-i-sibiu, bukarests-tunnelbana | 1500-1799, 1800-1899, 1946-1979 | Årtal stämmer mot Wikidata (1517 invigning, 1817, 1979; invigning 19 dec 1979). Summary är en ensam mening utan fakta utöver årtalet. | Förbättring: tunn text |
| templet-i-evora | 1-1499 | Källsidan (cm-evora.pt) gick inte att läsa i relevanta delar. Andra sidor bekräftar tempel på forum, ca 1:a årh. e.Kr.; påståendet "vattnet i bassänger runt templet speglade byggnaden" hittades inte i någon öppnad källa. | Ej kontrollerat (bassängerna) |
| grundlagen-i-tarnovo, albaniens-sjalvstandighet, motet-i-lezhe | 1800-1899, 1900-1945, 1-1499 | loc.gov gav 403. Fakta bekräftade via andra öppnade sidor (Tarnovo: enkammarparlament, 16 april 1879; Vlorë 28 nov 1912, provisorisk regering bildad 4 dec, alltså inte samma dag; Lezhë 2 mars 1444 via Wikidata). | Ej kontrollerat mot angiven källa |
| alcobaca, mafra, douro, visegrad, mostar, radimlja | 1-1499 m.fl. | UNESCO gav 403 på angivna adresser. Via sökträffar på UNESCO bekräftat: Alcobaça (Afonso I, 1100-talet, cistercienser), Mafra (planerat 1711), Mostar (nedrasat 1993, 2004 öppnat), Višegrad (Sinan, 11 valv; 1571–1577 bekräftat bara av visegradturizam.com, UNESCO säger "slutet av 1500-talet"), Douro (1756 står i UNESCO-nomineringen, inte tydligt på angiven listsida). Radimlja: källor säger 1400- och 1500-talen, främst från 1480-talet; spannet 1400~/1599~ är brett men inte fel. | Ej kontrollerat mot angiven adress; Förbättring: lägg till turism-/nomineringskälla för Višegrad och Douro |
| stari-most-ateruppbyggd | 1980- | Summary: "återuppbyggdes 2004"; UNESCO anger olika slutår (2002 respektive 2004) på olika sidor. | Förbättring: `note` |
| bivax-pa-tanden-vid-loka | fkr | Artikeln (PLOS ONE) använder Lonche, nära Loka, spann 4705–4450 cal f.Kr. stämmer. Källan säger att före dödens vax är "mer övertygande" men utesluter inte efter döden; summary säger att forskarna "inte kunde avgöra". | Förbättring: nyans |
| mjolk-i-lerkarl-vid-pokrovnik | fkr | 5715–5576 cal f.Kr. (kärl 42) och "5700 f.Kr." stämmer, men artikeln nämner inte vilken plats kärl 42 kom från; Pokrovnik är en slutsats (tidigaste platsen). | Ej helt kontrollerat (plats) |
| hexavrattningen-i-lillhardal-1672 | 1500-1799 | Märet Jonsdotter-artikeln bekräftar 1672, 1668, Spångmyrholmen; "cirka 280" bekräftat i Det stora oväsendet-artikeln. "Stor-Märit" saknas i öppnade sidor. | Ok, förbättring: namnet |
| forsta-samiska-landsmotet-i-ostersund | 1900-1945 | Wikipedia nämner inte riksdagens anslag 1917, men riksdagsskrivelse 1917 och sökträffar bekräftar att riksdagen bad om medel och 4 000 kr beviljades; datum 5–9 febr 1918. | Ok (källa saknas i `sources`) |
| lacko-borg-byggs | 1-1499 | 1294 (diplomatarium) och 1298 (slottets sajt, Messenius) bekräftade; spannet 1294/1298 bra. | Ok |

## Kontrollerade utan anmärkning

| id | fil | Vad kontrollerat | Källa öppnad |
|---|---|---|---|
| tangdynastin-grundas | 1-1499 | 618, Gaozu 618–626, 907, Chang'an, Li Yuan guvernör i Taiyuan | en.wikipedia Tang_dynasty |
| kejsarkanalen-fullbordas | 1-1499 | 605–609 (källan 604–609, 605 första delen), 400-talet f.Kr., 1 776 km | en.wikipedia Grand_Canal_(China) |
| qingdynastin-i-peking | 1500-1799 | april 1644, Shunzhi 1644–1661, 1616/1636/1644 | en.wikipedia Qing_dynasty |
| slaget-vid-chamdo-1950 | 1946-1979 | 6/7–24 okt 1950, de facto självständigt, annektering | en.wikipedia Battle_of_Chamdo |
| kinas-wto-medlemskap | 1980- | 11 dec 2001, ministerkonferens | en.wikipedia China_and_the_WTO |
| chang-e-4-landar-pa-manens-baksida | 1980- | 7 dec 2018, 3 jan 2019, Yutu-2, Xichang | en.wikipedia Chang'e_4 |
| kailasa-templet-i-ellora | 1-1499 | Krishna I 756–773, två inskrifter, ingen invigningsinskrift, osäkert | en.wikipedia Kailasa_Temple |
| delhisultanatet-bildas | 1-1499 | 1206, Aibak, 1526, Lahore, Delhi 1214 | en.wikipedia Delhi_Sultanate |
| indiens-konstitution-1950 | 1946-1979 | 26 nov 1949, 26 jan 1950, längsta | en.wikipedia Constitution_of_India |
| mangalyaan-nar-mars | 1980- | 5 nov 2013, 24 sep 2014, fjärde organisationen | en.wikipedia Mars_Orbiter_Mission |
| pueblorevolten-1680 | 1500-1799 | 10–21 aug 1680, Popé, Ohkay Owingeh, 1692 | en.wikipedia Pueblo_Revolt |
| dawes-act-1887 | 1800-1899 | 8 feb 1887, 138 till 48 miljoner acres | en.wikipedia Dawes_Act |
| indian-citizenship-act-1924 | 1900-1945 | 2 juni 1924, 125 000 av 300 000 (omfattade; resten var redan medborgare), 1938 sju stater, Onondaga | en.wikipedia Indian_Citizenship_Act |
| florentinerkodexen-blir-klar-1569 | 1500-1799 | 1545, tolv böcker, 1569, Florens | en.wikipedia Florentine_Codex |
| konstitutionen-1857 | 1800-1899 | 5 feb 1857, fueros, Reformkriget 1858–1860 | en.wikipedia Constitution_of_1857 |
| zapatistupproret-1994 | 1980- | 1–12 jan, NAFTA, 153 döda | en.wikipedia Zapatista_uprising |
| jordbavningen-i-mexico-city-1985 | 1980- | 19 sep 1985, 8,0/8,1, 5 000–45 000, cirka 10 000 | en.wikipedia 1985_Mexico_City_earthquake |
| muhammad-ali-blir-wali-i-egypten-1805 | 1800-1899 | 17 maj 1805–20 juli 1848, ulama | en.wikipedia Muhammad_Ali_of_Egypt |
| nag-hammadi-biblioteket-hittas-1945 | 1900-1945 | "sent 1945", 12+1 kodexer, 52 skrifter | en.wikipedia Nag_Hammadi_library |
| egyptiska-revolutionen-1952 | 1946-1979 | 23 juli 1952, kupp, republik 1953 | en.wikipedia Egyptian_revolution_of_1952 |
| universitetet-i-sofia, sofias-tunnelbana | 1800-1899, 1980- | 1 okt 1888; 28 jan 1998 | wikidata Q841581, Q234707 |
| tiranastationen-oppnar | 1946-1979 | 1949 (Wikidata, från polska Wikipedia) | wikidata Q3175984 |
| panteleimonkyrkan-i-gorno-nerezi | 1-1499 | 1164 (Wikidata från ryska Wikipedia) | wikidata Q1261206 |
| jordbavningen-i-skopje | 1946-1979 | 26 juli 1963, Jugoslavien | wikidata Q578179 |
| pelister-blir-nationalpark | 1946-1979 | 30 nov 1948 | wikidata Q3364519 |
| pesten-i-kotor | 1500-1799 | 1572 | en.wikisource Britannica 1911 Cattaro |
| durmitor-blir-nationalpark | 1946-1979 | 1952 | wikidata Q3364446 |
| montenegro-forklarar-sig-sjalvstandigt | 1980- | 2006 | enlargement.ec.europa.eu |
| kroatien-gar-med-i-eu | 1980- | 2013, kuna (EU-sidan anger år, ej dag) | economy-finance.ec.europa.eu |
| rijeka-europeisk-kulturhuvudstad | 1980- | 2020, vatten, arbete, migration | culture.ec.europa.eu |
| novi-sad-europeisk-kulturhuvudstad | 1980- | 2022, närmare västra Balkan/EU | culture.ec.europa.eu |
| bosattningen-vid-vinca-belo-brdo-overges | fkr | andra hälften av 4500-talet f.Kr., två brända lager | zenodo.org/records/259421 |
| slovenien-gar-med-i-eu | 1980- | 2004, tolar till 2007 | economy-finance.ec.europa.eu |
| grundlagen-i-cadiz | 1800-1899 | 19 mars 1812, nationen suverän | constitucion.congreso.es |
| skara-stift-bildas | 1-1499 | Thurgot 1014, äldsta stift, jubileum 2014 | sv.wikipedia Skara_stift |
| vastgotalagen-sammanstalls | 1-1499 | 1219–1225, äldst, handskrift efter 1281 | sv.wikipedia Västgötalagen |
| boras-far-stadsprivilegier | 1500-1799 | 29 juni 1621, 25 maj 1622 | sv.wikipedia Borås |
| trollhatte-kanal-oppnas | 1800-1899 | 1800, nära 2 m, ombyggd efter ca 40 år till nära 3 m, dammar brast | sv.wikipedia Trollhätte_kanal |
| jokkmokks-marknad-1605 | 1500-1799 | 1605, Lule lappmark, kronan kontroll/skatt | sv.wikipedia Jokkmokks_marknad |
| jamtland-blir-svenskt | 1500-1799 | 13 aug 1645, Torstensonska kriget | sv.wikipedia Freden_i_Brömsebro |
| overhogdalsbonaderna | 1-1499 | kol-14 1040–1170, 1909, Jamtli | sv.wikipedia Överhogdalstapeten |
| hexavrattningen-i-lillhardal-1672 | 1500-1799 | 16 apr 1672, Spångmyrholmen, 1668, ca 280 | sv.wikipedia Märet_Jonsdotter, Det_stora_oväsendet |
| jarnvagen-nar-sveg-1909 | 1900-1945 | 1909, 123 km, enskild till 1919 | sv.wikipedia Orsa–Härjeådalens_Järnväg |

## Luckor (saknas)

Byggt bara på öppnade sidor och en körning av `python3 tools/tackning.py` (rapportfilen raderades). Blockerar inte releasen.

- Ukraina: ingen ny landskortshändelse i listan (landet nämndes i uppdraget); 26 äldre händelser nämner landet; om ett landskort är planerat är ej kontrollerat.
- Spanien: bara en ny händelse (Cádiz 1812) i listan.
- Balans enligt tackning.py: Asien har 565 händelser mot Europas 978; 1300-1400-talen har 8 respektive 7 asiatiska och 3 respektive 8 oceaniska händelser; Förhistoria saknar händelser i kategorin krig (0, förväntat) och sport (0 före 3000 f.Kr. i rapporten).
- Kategorier med tom cell i Antiken: krig Amerika/Oceanien (0), vetenskap Oceanien (0), ekonomi Oceanien (0).
- Wikidata-ensamma landskortshändelser (Rumänien, Bulgarien, Albanien, Nordmakedonien, Montenegro) skulle vinna på en andra, oberoende källa (nationell kulturarvsdatabas) och en längre summary.
