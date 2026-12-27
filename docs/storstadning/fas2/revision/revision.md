# Revision av fas 2 (Storstädningen #4572)

Skriven 2026-12-26 av Revisorn. Inget i repot är ändrat. Alla siffror är omräknade ur `wt/` (main 0aeb1e00), egna webbläsarkörningar (port 8830) eller kritikernas egna bevisfiler.

## 1. Kortfattat

- **74 stickprov över 19 kritiker (minst 3 per kritiker, 301 fynd totalt):** 57 bekräftade, 10 bekräftade delvis eller med förbehåll, 4 rättade (siffra eller omfång), 3 motsagda eller överdrivna.
- **Inga påhittade siffror hittades.** De flesta räkningar stämmer exakt när jag räknar om dem. De fel som finns är små (en nämnare, ett tryckantal, en summa) utom två fynd som är fel eller för starka: k8-012 och k13-003.
- **Urvalet:** 16 siffror i Måttstocken och Utslaget omräknade, alla stämmer (två med en förklarad skillnad på 1).
- **Täckning:** alla 19 kritiker har fyllt `tackning`; mekanisk matchning mot fas 0:s 2 034 substantiva rader ger 198 helt otäckta (10 %, lös matchning) eller 896 (44 %, strikt matchning). Verkliga enheter, skärmläsare, översatta händelsetexter och felvägar är de tunnaste rutorna.
- **Mest pålitliga:** k2, k11, k12, k14, k16-de, k9, k1. **Minst:** k13 (ingen konkurrent kördes) och persona-kritikerna k5/k6/k7 (agent spelar människa).

## 2. Rättade, motsagda och delvis bekräftade fynd (åtgärd i uppföljning)

| Fynd | Utfall | Vad som är fel eller saknas |
|---|---|---|
| k10-slaktaren-007 | rättad (liten) | images/lager 8 157 738 B + skog-* 69 721 346 B = 77,9 MB, inte 78,6; 243 skog-, 400 terrang-, 63 lager-filer och 122,1 MB terräng stämmer |
| k1-grafik-006 | rättad (liten) | Kontrast 5,12-13,4 / 1,06-2,78 / 1,02-1,81 och ΔE-värdena stämmer exakt (egen omräkning ur model.js), men det finns nio par under ΔE 26, inte sex (utöver de sex nämnda även natur/upptackter 24,9, klimat/rymden 25,2 och vetenskap/rymden 25,98) |
| k5-nykomlingar-a-002 | rättad (siffra) | Kritikern anger "ca 17 tryck" till första kriget för 11-åringen; hennes eget stegloggfil k5a-steg-p1.log visar att Meny>Visa>Sök>Krig(66) nås på tryck 28 och Mongolernas erövringar på tryck 29. 15-åringens "4 tryck via lektionstur" stämmer mot p2-loggen. Fyndet (ingen väg) står, men tryckantalet är underskattat. Personan är en agent som spelar 11-åring, inte ett användartest. |
| k13-003 | överdriven | Rubriken "ingen jämförd tjänst gör det" är ett negativt allmänpåstående; kritikern öppnade bara 8 sidor, Chronas, GeaCron och Timelapse gav tomma JS-skal och bedömdes ur tredjepartstext, och inget konkurrerande gränssnitt har körts. Siffran "37 procent av globen" (Visste du?-kortet) kunde inte spåras i fas 0-filerna (m1 anger fri glob 53,4 % med tryckprov, 74,5 % rektangelunion, 49,7 % med paneler) |
| k15-009 | rättad (nämnare) | Saknade citatöversättningar stämmer (en 33, de 2, es 7, fr 4) men nämnaren "321" är fel: data/citat.json har 83 citat, så 33 saknade engelska = 40 %, inte ~10 %. Fyndet är alltså allvarligare än framställt |
| k8-ux-tillganglighet-012 | delvis motsagd | Egen körning: #y=2300 -> 2026 och #y=-999999 -> 100 000 f.Kr. utan besked stämmer. Men #y=abc blir "Före 1325" (startåret), inte "1 f.Kr.", och en rad "Året ”abc” i länken är inte ett tal, så länken kunde inte öppnas. Globen visar startläget." visas (js/controllers/link-notice.js, link.badYear). Med ?y=abc (frågesträng) visas inget besked. Påståendet "ingen notering, 1 f.Kr." gäller inte main |
| k10-slaktaren-001 / k2-interaktion-003 (konflikt mellan kritiker) | motsagd i definition | k10 (via fas 0 m2) räknar 82/102 kontroller varav 57/69 romber vid 1280/1920 (bara ej skymda enligt elementFromPoint). k2 och egen mätning (port 8830) ger 124-125/129-130 varav 97 romber (alla synliga i fönstret; 40 av 97 skyms av en granne). Båda stämmer med sin definition, men k10:s "-89 %/-91 %" bygger på den smalare definitionen. Mobil 33/34 stämmer i båda. |

Delvis bekräftade (siffran eller tolkningen behöver förbehåll):

| Fynd | Förbehåll |
|---|---|
| k10-slaktaren-002 | 302 filer, 60 850 rader, 4 620 298 B stämmer exakt; PROVLAGE=false (prova-bygge.js:3), GEOLOGIC_ENABLED=false (state.js:125), build-site.sh:103 kopierar alla js stämmer. 173 nåbara/130 ej nåbara inte exakt reproducerat: statisk importgraf från main.js ger 168 filer/35 986 rader, dynamiska importer bakom provlägesgrind avgör resten. |
| k10-slaktaren-005 | Filstorlekar sources 3 451 665 B, routes 820 604 B (15 filer), moments 748 906, bildlager 694 630, citat 203 333, upptackt 92 680, uppdrag 33 000 stämmer; summan 6,03 MB stämmer. 14,47 MB (serverlogg) ej omräknad. |
| k10-slaktaren-012 | 1 609 händelser med bild, images/events 141 271 538 B stämmer; 572/1 037-uppdelningen ej omräknad |
| k1-grafik-004 | 725/1082=67 % på 12 px, 73 % under 14 px stämmer, 14 storlekar mobil, 75 font-size-deklarationer i style.css stämmer. Men påståendet "inget under 12 px utom en 9,5-pixels rubrik" gäller inte datorn: audit-dator har 15 textnoder under 12 px (11 px x8, 11,5 x2, 10,5 x2, 9,5 x3) |
| k3-rorelse-003 | Alla nio glapp över 2 s (6 286 ... 2 028 ms) stämmer mot jsonl; slump i js/figurer-yta.js rad 7 stämmer. "403 anrop yta()" kunde inte återskapas: grep ger 538 anrop (499 unika namn) |
| k4-formsprak-003 | Färgliteraler i figurkoden: egen räkning 4 162 (3 270 unika) mot 4 276 (3 377) påstått - samma storleksordning; "övrig JS" 183 unika mot påstått 72 (annan filavgränsning), kvoten 15-45x gäller i båda. Figurerna syns inte i produktion (kritikern säger det själv) |
| k7-nykomlingar-c-001 | Skärmtexten stämmer och räkneexemplen (4 493+2 074+67+52=6 686 mot 5 944; 1 064+176=1 240 mot 1 116) är riktiga, men slutsatsen "motsäger sig själva" är för stark: sidan säger själv att en källa kan höra till flera grupper, så grupperna kan överlappa. "Religioner 0 källor · 67 uppgifter" är däremot en verklig oklarhet. Orsaken är märkt GISSAD av kritikern. |
| k8-ux-tillganglighet-004 | Egen körning: med #y=1325 i adressen (Händelser på) kommer år-rutan som Tab-stopp 20 och Meny som 25 (som påstått), men på en ren start (?lang=sv, Händelser av) är årtalet stopp 2 och Meny stopp 7: markörerna ligger bara före när markörlagret är på. Kritikern beskriver det som "från sidans början" utan att nämna villkoret. Inget main-landmärke (0) stämmer. |
| k15-015 | fr: 531 krulliga/8 raka och en: 63/16 (påstått 15) stämmer; sv: ” i 30 texter, inte 89 (kan vara teckenräkning); raka " i focus.noMatch, print.detectiveIntro, print.detectiveTeacher, teacher.prehist.p2 stämmer; tysk rak apostrof finns inte i data/ui/de.json (finns eventuellt i turdata) |
| k7-nykomlingar-c-002 | data/sources.json: 13 323 källposter, 7 199 med Wikipedia, 1 452 med Wikidata (kritikern 15 129/7 397/1 457 ur källregistret); av 1 034 händelser med two-sources har 749 Wikidata som ena källan, 319 exakt Wikipedia+Wikidata. Poängen (andra källan ofta Wikidata) stöds; procenttalet 62 % bygger på annan nämnare (54 % mot sources.json) |

## 3. Bekräftade stickprov

| Fynd | Hur det kontrollerades och resultat |
|---|---|
| k10-slaktaren-001 | 33/14 under 44 px (m1-json), 82/102 (m2 huvudsiffror), 57/69 romber, procent -73/-89/-91 stämmer |
| k10-slaktaren-003 | 22 teman, 33 turer, 8 förval (views i data/vyer.json), 12 bildlager i bildlager.json stämmer |
| k10-slaktaren-004 | Meny i index.html: 4+3+3+5+3 poster + Börja om = 19 i 5 grupper |
| k10-slaktaren-010 | 22 teman, 20 saknar sources (fältet tomt); alla 22 är source-checked |
| k1-grafik-002 | audit-json summerad: mobil Mono 673/1082, Instrument 345, Fell 64; dator 794/1390, 475, 121 |
| k1-grafik-007 | style.css 578 930 B, 32 radier, 56 box-shadow, 24 keyframes, 75 font-size stämmer; färgvariabler 122 med strängare regex (127 påstått), hexvärden 241 (234 påstått) |
| k1-grafik-001 | 16 frame-*-klasser i style.css; bildbeviset (8 år i en montage) visar pergament, svart med guldram, marinblå och randig luftpostram |
| k1-grafik-005 | Bilden visar axeletiketten "1000 f.Kr." tätt över raden "Tecken ● händelse"; överlappet är litet, "delvis täcks" något starkt |
| k1-grafik-008 | Stillbilden visar likadana grå fotsoldater och stridsvagnar på sandfärgat bord; värderingen "leksak" är subjektiv men bilden stöder den |
| k2-interaktion-002 | Egen körning port 8830: 1280x800 Källor 23 utanför, Hjälp 32, Inställningar 0 (exakt som påstått); mobil Källor 21-23 utanför (fokus lämnar dialogen efter 22 Tab) |
| k2-interaktion-001 | Egen körning: robots.txt -> index -> Meny -> Hjälp (history.length oförändrad 3->3) -> goBack lämnar till robots.txt |
| k2-interaktion-003 | Egen mätning 1280x800: 125 synliga varav 97 tff-romber (kritikern 124/97); mobil 34 (kritikern 33), 12 romber |
| k3-rorelse-002 | Egen omräkning ur k3 jsonl: 24 slag, median 4,25 bilder/s, lägsta Poltava 3,3, alla 24 har bildglapp över 1 s (min 1 031 ms). Mätt i programvaru-GL (kritikern säger det själv); gäller dev-läget ?prova=animationer, inte produktion |
| k3-rorelse-004 | Omräknat ur data/moments.json: 126 animationer, 3 601 s, median 25,5, 78 över 20 s, 42 över 30 s, 24 på 40 s eller mer, längst 61,5 s - exakt |
| k3-rorelse-001 | Montaget visar textpanelen över halva mobilskärmen på Halley, Leoniderna och Tunguska; men animationerna finns bara med ?prova=animationer (isProva i main.js:1406), alltså inte i produktion |
| k4-formsprak-002 | Omräknat ur data/handelser: image.kind historisk 1 576, illustration 33 - exakt |
| k5-nykomlingar-a-003 | Loggen visar 8 tryck till sökfältet (Kom igång, Nästa, Nästa, Utforska fritt, Meny, Visa, Sök, fält) och att Sök ligger i Meny > Visa |
| k6-nykomlingar-b-002 | Bild k6-b-pensionar-31-zoom150-hastings.png: -100/+100 klippta, Turer/Meny flyter över händelsekortet och täcker stängknappen vid 267 px |
| k6-nykomlingar-b-003 | js/ui-scale.js: MANUAL_MIN_WIDTH=900, under 900 px blir skalan 1; inställningstexten säger "Gäller skärmar från 900 px bredd". Avsiktligt designval, men fyndet beskriver det riktigt |
| k8-ux-tillganglighet-001 | Egen körning: Hoppa till år (#jump-pop) y=163 h=431 bottom=594 mot 390 (844x390) och y=85 h=431 bottom=516 mot 400 (640x400), ingen rullning (overflow visible, scrollHeight=clientHeight) - exakt |
| k9-formgivaren-001 | style.css 6 725 rader, 16 frame-klasser, 32 radier, 56 skuggor stämmer. Antal typstorlekar varierar med räknesätt: 19 (font-size i px), 32-33 (inkl. font-shorthand och calc), 30 (k9), 36 (k4) - alla tre kritikerna anger olika tal utan att det motsäger fyndet |
| k9-formgivaren-005 | Egen omräkning ur model.js: minsta ΔE76 för de 15 kategorifärgerna är 15,6 normalt och 8,9 för deuteranopi (Machado, upptackter/kultur) - exakt; Bastiljen-bilden och källposten commons-bild-stormningen-av-bastiljen (Public domain) finns |
| k11-001 | Summan 22+8+15+22+33+11 = 111 stämmer; 22 teman, 33 turer, 8 förval, 15 kategorier verifierade ur data. 169 ingångar (dubbelräkning) är kritikerns tolkning och inte omräknad |
| k11-002 | Omräknat ur data/teman.json mot events.json: unionen av temana 906 av 4 366 (20,8 %); krig 10,1 %, hälsa 6,7 %, katastrofer 6,8 %, sport 4,9 %, barn 0 %; Människoarter 0 händelser - exakt |
| k11-003 | Omräknat med kritikerns egen mappning kategori->8 teman mot data/funfacts.json: 106 kort, 69 korsar minst två teman, 37 inom ett, 70 korsar två av 15 kategorier - exakt |
| k12-redaktoren-002 | Omräknat ur data/ui/sv.json: prova.* 187/874, resa.* 218/1 148, animation.* 46/566, mapPrototype.* 7/41 = 458 nycklar, 2 629 ord = 19,7 % av 13 360 ord - exakt |
| k12-redaktoren-003 | 190 037 ord, 43,5 i snitt, median 43, 538 över 55 ord, 129 över 70 - exakt; meningsandelen 62 % (egen meningsdelare) mot 61 % |
| k12-redaktoren-004 | 2 038 anteckningar, 81 548 ord, 285 över 60 ord (23 117 ord), 43 över 100 (5 532), störst 205, och 20,2 % av orden ligger över 40 per anteckning - exakt (titeln är tvetydig: 42 % av anteckningarna är över 40 ord) |
| k12-redaktoren-005 | 312 steg, 17 154 ord, median 49, 108 över 60, 46 över 80, störst 129 - exakt (titelns "i snitt 55" är medel 55,0 = 17 154/312; median 49) |
| k13-001 | 22 lager (egen räkning ej gjord för lager), 8 förval, 22 teman, 33 turer verifierade ur data; konkurrentjämförelsen bygger på beskrivande sidor, ingen är körd |
| k13-006 | Egen hämtning av seterra.com: 12 gränssnittsspråk inkl. Svenska och "+400 Map Quizzes" (rubriken säger 300-400, brödtexten "300+": appbutikslistor oense, kritikern säger det). Omdömet "klen kopia" och "116 härledda quizrader" ej belagt: data/quiz.json har 38 frågor |
| k14-larare-002 | Omräknat ur data/turer: 21 lektioner, alla 21 har "Presentationsläge" i lesson.teacher.sv, 0 nämner "Visa på duken"; teacher.js:93-95 returnerar när lesson.active - exakt |
| k14-larare-005 | Förintelsen 20 steg/45 min, Kolonierna 19 steg/45 min ur data/turer - exakt |
| k15-001 | data/ui/sprak.json: en unreviewed, de/es/fr reviewed av "Codex (DasKrokodil)", translatedBy Claude Code, Codex; 2 231 nycklar i en/de/es/fr (sv 2 151 + 80 cat.* ur model.js) |
| k15-006 | lineage.followLabel/legend innehåller Fokus/Focus/Enfoque/Focus i alla språk och focus.exit = "Lämna Följ"/"Folgen verlassen"/"Salir de Seguir" - exakt citerade |
| k16-de-001 | focus.exit de = "Folgen verlassen" (data/ui/de.json); lineage.followLabel/legend de använder "im Fokus" |
| k16-de-002 | place.type.state de = "Bundesstaat" (och place.types.state "Bundesstaaten") för alla stater, inklusive delstater och schweiziska kantoner |
| k16-de-003 | Egen körning (?lang=de, 400x800): fältet "Hoppa till år" avvisar "44 v. Chr.", "800 n. Chr." och "44 v.Chr." med "Geben Sie ein Jahr oder ein gültiges Datum ein." medan "1066" tas emot - trots att time.bce = "v. Chr." |
| k16-en-001 | en play.pausesAt och teacher.shareText hänvisar till "More › Settings"/"Share under More", men menyn heter "Menu". Rotorsaken ligger i svenskan: sv play.pausesAt säger "Mer › Inställningar" men menyn heter Meny, så felet är inte en översättningsbrist |
| k16-en-002 | en lineage.followLabel "Follow {name} in Focus", lineage.legend "can be followed in Focus" |
| k16-en-006 | en jump.bceTitle och range.bceTitle = "The year is before the Common Era (BC)" - exakt |
| k16-es-001 | es lineage.followLabel "en Enfoque", focus.exit "Salir de Seguir" |
| k16-es-004 | es teacher.metre.p6 innehåller "coge una cinta métrica" (att "coger" är vulgärt i delar av Latinamerika är ett språkomdöme, inte kontrollerat) |
| k16-es-006 | es play.pausesAt "Se cambia en Más › Ajustes" medan menyn heter Menú och Ajustes är en post i den (se även en-001, samma rotorsak i sv) |
| k16-fr-001 | fr start.line "Lisez la carte ci-dessous." och start.lineTap "Touchez la carte ci-dessous." (rubrikraden syftar på kartan/kortet) |
| k16-fr-011 | fr: 8 UI-texter med rak apostrof, 2 med raka citattecken - exakt (och 531 med krullig) |
| k16-fr-012 | fr resa.won "Il te reste {n} pièces" och hunt.progress "{n} continents sur {count}" saknar pluralhantering för n=1 |
| k16-fr-010 | Schöningen-spannet "337 000 ... 300 000" står i teacher.prehist.p3 (sv och fr) och händelsen spjuten-fran-schoningen har start -334999, end -297999; kritikern flaggar rätt till historikern i stället för att ändra |
| k4-formsprak-001 | 16 frame-*-klasser i css/style.css (egen räkning) |
| k8-ux-tillganglighet-010 | CSS-deklarationer med typstorlek under 12 px: egen räkning 75 (font-size + font-shorthand) mot påstådda 67 - samma storleksordning |
| k5-nykomlingar-a-012 | js/controllers/labels.js:141 har hårdkodad svensk text `${n} händelser nära varandra: … Zooma in.` (aria-label) i stället för ui(); en.json har nyckeln flat.clusterLabel/cluster.listLabel för andra vägar |
| k9-formgivaren-001 (tillägg) | Mono används 240 av 503 var(--f-*)-användningar (body 185, display 75) - exakt som påstått |
| k14-larare-007 | 101 stegfrågor i 21 lektioner, 32 med answer (4-6: 24/25, F-3: 0/8, 7-9: 8/68) - exakt |
| k14-larare-011 | data/uppdrag.json: 12 uppdrag, 11 med lesson; teacher.huntText säger "inte kopplat till lektionerna" - exakt |
| k6-nykomlingar-b-010 | Egen mätning: Visste du?-romberna är 18x16 px på mobil (12 st); på dator är de 13x13 px (97 st) |
| k7-nykomlingar-c-003 | Egen mätning: 12 romber på 18x16 px på 400x800 - exakt som påstått (Visste du?-kortets handtag 36 px h ej separat mätt) |
| k10-slaktaren-013 | Rombstorlek: 18x16 på mobil, 13x13 på dator (egen mätning); brödtexten "alla 18x16" stämmer bara på mobil, rubriken säger rätt "13x13 till 18x16" |

## 4. Urvalets siffror (Måttstocken u1 och Utslaget u7)

| Dokument | Siffra | Påstått | Egen omräkning | Dom |
|---|---|---|---|---|
| Måttstocken | Händelser som visas: 4 365 (4 366 minus en draft) | 4 365 | 4 365 | stämmer |
| Måttstocken | Krig 661 = 15,1 % av alla | 661 / 15,1 % | 661 / 15,1 % | stämmer |
| Måttstocken | major 501, top 54, unionen 508, significance 123, båda 41, union 590 | 501/54/508/123/41/590 | 501/54/508/123/41/590 | stämmer |
| Måttstocken | reach local 125; med bild 1 609; med wikidata-fält 1 615 | 125/1 609/1 615 | 125/1 609/1 615 | stämmer |
| Måttstocken | Krigsandel av de markerade (major/top): 33,9 % | 33,9 % | 33,9 % (172 av 508) | stämmer |
| Måttstocken | Händelser med significance/major/top per kategori (krig 202, civilisationer 202, kultur 47, religion 43, människan 30, ekonomi 16, vetenskap 16, hälsa 11, katastrofer 10, upptäckter 8, klimat 2, rymden 2, natur 1, sport 0, barn 0) | som angivet | identiskt för alla 15 | stämmer |
| Måttstocken | Antal källor per händelse: 1 källa 907, 2 källor 2 142 | 907 / 2 142 | 907 / 2 142 | stämmer |
| Måttstocken | Wikipedia-mått finns för 1 512 händelser; median språk alla 31; significance 74; major/top 36; krig 24; kultur 39 | 1 512/31/74/36/24/39 | 1 512/31/74,5/36/24/39 (ur wd_sitelinks.json) | stämmer (74,5 avrundat) |
| Måttstocken | Spearman major/top mot antal Wikipedia-språk: 0,042 | 0,042 | 0,042 (egen rangkorrelation på 1 512 par) | stämmer |
| Måttstocken | Krig som enheter: 66 paraplyer, 378 delhändelser (partOf), 217 fristående = 283 enheter | 66/378/217/283 | 66/378/217/283 | stämmer |
| Utslaget | Markörer på globen: 3 893 = 4 365 - 324 dolda delhändelser - 148 personer | 3 893 | 3 893 (regel: partOf dolt utom top; kind person dolt) | stämmer |
| Utslaget | Krigsmarkörer 336 = 8,6 % av 3 893 | 336 | 337 enligt datan, 336 när den ena händelsen utan location räknas bort | stämmer (±1 förklarat) |
| Utslaget | Krig, världsdelsfördelning i datan 28/34/13/17/7 % och på globen 31/32/15/17/5 % | 28/34/13/17/7 och 31/32/15/17/5 | 28/34/13/17/7 och 31/32/15/17/5 (tools/tackningsrapport.py region()) | stämmer |
| Utslaget | Vid ett exakt år: median 49 markörer, högst 81 (1350); 68 vid 1066 och 80 vid 1325 enligt webbläsaren | 49 / 81 (1350) / 68 / 80 | 49 / 82 (1350) / 68 / 80 (enkel modell: start<=år<=slut på synliga händelser) | stämmer (82 mot 81 = en händelse utan location) |
| Utslaget | Visste du?-kort: 106, varav 69 korsar minst två av åtta teman (kritikerns mappning) | 69 av 106 | 69 av 106 (70 av 15 kategorier) | stämmer |
| Utslaget | Kategorin Människans ursprung / klimat etc.: antal per kategori (t.ex. 908, 772, 661, 333, 304, 298, 167, 165, 150, 148, 131, 122, 112, 80, 14) | som angivet | identiskt | stämmer |

Anmärkning: 2 369 markörer med 0 poäng och krigsmodellens "0 krigsmarkörer i 70 % av åren" omräknades inte (kräver måttstockens poängfunktion respektive hela årsmodellen).

## 5. Täckning: tomma och tunna rutor

**Metod.** Fas 0:s täckningslista = rader i f0/a1..a8 (3 168). Jag räknade bort 1 134 mallrader (614 kartskivor, 483+16 3D-figurer, 21 väsen) och fick 2 034 substantiva rader. Matchade rad mot alla kritikers fynd, täckning, provat och md-text. Matchningen är mekanisk och därför bara en indikator: LÖS = något distinkt ord ur radens namn, filnamn ur finns_i eller radens id förekommer; STRIKT = bara radens id eller filnamn ur finns_i förekommer.

- Fas 0-rader: 3168; mallrader borträknade: 1134; substantiva: 2034.
- Lös matchning: 1836 träffade, **198 ej träffade** (per område: a1 1, a2 24, a3 34, a4 41, a5 0, a6 2, a7 90, a8 6).
- Strikt matchning (id eller filnamn): 1138 träffade, 896 ej (per område: a1 105, a2 136, a3 244, a4 189, a5 6, a6 28, a7 134, a8 54). Den strikta siffran är en undre gräns: fas 0-raderna citerar sällan samma id eller fil som kritikerna.
- JS-filer: 93 av 302 nämns vid namn av någon kritiker.
- Bevisreferenser: 853, varav 3 pekar på filer som saknas (k12-004 m5.txt, k12-012 m17.txt, k3-011 css-rorelse.txt).

Viktigaste otäckta grupper av rader (lös matchning):

- a3 T-017..T-022 snabbhoppsknapparna (500 f.Kr.-1000 ... Idag), T-137/T-138 skalknapparna, T-165..T-173 spelknappens lägen och fartvalen (1/5/25/100 år/s), T-175..T-177 stegupplösning: bedömda globalt av k2 och k3 (uppspelning 1, 25, 100 år/s) men ingen rad har egen bedömning; ingen mätte 100 år/s på riktig GPU
- a4 Samtidigt-knappen, Händelser-växeln, Stäng (x) i Samtidigt, världsdelsflikarna, "Visa N till", Börja här-lapp, händelsemarkörens medalj: täcks i praktiken av k2/k5/k6 men utan egen bedömning per kontroll
- a2 kategoriknapparna (Natur, Krig, Sport, Hälsa, Barn), lagertyp tur, mek.z-ordning, mek.tända-släcka: ingen kritiker bedömde ritordning (Z) eller att barn-kategorin (14 händelser) går att välja
- a6 ?ar= (Ditt år-länk), ?lang= i adressen; a4 URL-tillstånd (hash) som helhet: bara k8 provade tre y-värden
- a7 75 UI-ikoner (ikon: anchor, ankh, aquila ... ) och 4 bildstilar: k1 tittade på sprite-filen (26 ikoner) men ingen granskade de 75 kart- och rikesikonerna var för sig (igenkännbarhet, 12 px)

### TUNNA RUTOR (att fylla i en uppföljningskörning)

| Ruta | Antal kritiker | Skäl | Prioritet |
|---|---|---|---|
| Service worker, cache, offline, installerbarhet (PWA) | 0 | Ingen kritiker nämner det; sidan har ingen offlinebedömning alls | hög |
| Riktig GPU, riktig telefon och projektor (3D, animation, bildfrekvens, laddtid) | 0 | Alla rörelse- och prestandamätningar är gjorda i programvaru-GL i molnet (k3, k4, k9 säger det själva). Ingen siffra om bildfrekvens eller laddtid kan tas som mått på verkligheten | hög |
| Skärmläsare (VoiceOver, TalkBack, NVDA) och tangentbord med riktig hjälpmedelsprogramvara | 1 | k8 (och k2 delvis) provade bara DOM, aria och Tab; alla övriga skriver "ej provat"; 31 aria-live-regioner nämns men ingen lyssnade | hög |
| Översatta händelsetexter (summary, note) på de, es, fr, en | 1 | Cirka 76 400 textobjekt per språk i data/; k16-kritikerna läste gränssnittet (2 231 nycklar) och k16-de sökte bara känsliga ord i händelsedata. Ingen läste en slumpmässig uppsättning översatta händelser mot svenskan | hög |
| Händelsebilder (1 609 st, 141 MB) och bildtexter, licensrader | 2 | k10 mätte vikten och k4 räknade bildslag (1 576 historiska, 33 AI); ingen tittade på ett urval bilder för passform mot texten, kvalitet på mobil eller bildtexternas kvalitet | medel |
| Månvy, QR-dialog, Dagens fråga, Affisch (affisch-a.html), Regionvy (#1641), Släktträd, Artjämförelse | 3-5 (mest som listrader i k10/k11) | Nämns i hänvisningar men saknar egen skärmbild och interaktionsprov hos någon granskare utom k4 (affisch) och k8 (QR/Quiz) | medel |
| Lektionsläge genomspelat som elev och som lärare (projektor 1920x1080, platt skola) | k14 (text), k7 (1280x720 telefon+projektor) | Ingen spelade en hel lektion (14-20 steg) igenom med stegfrågor, exit ticket och svarsblad på projektor och mobil och mätte tiden mot de angivna 30/45 minuterna | medel |
| Felvägar: tomma vyer, trasiga länkar, tomt sökresultat, nätverksfel, JS avstängt, långsamt nät | k8 (länkar), k5 (sökrutan) | a4 har 15 tomvy- och 4 trasig-vy-rader och a7 18 till; fas 1:s t5 tog slump/trasigt, men i fas 2 är bara 12 av 19 kritiker nära. Ingen testade fel när data/*.json inte hämtas | medel |
| Serverfunktionen functions/api/feedback.js och Skicka förslag från början till slut | 1 | Bara k8 provade formuläret (liggande telefon); ingen skickade ett förslag, kontrollerade felmeddelanden eller tillståndet efter sändning (CLAUDE.md: dirigenten granskar functions/) | låg (granskas av dirigenten) |
| Jordens läge (geologisk tid, avstängt i produktion) och 26 provlägen | k10, k4, k12, k3 | Bedömda som kod/dev, inte som produkt; i produktion är de av (GEOLOGIC_ENABLED=false, PROVLAGE=false), så de bör prioriteras lägre än ytor som visas | låg |
| Äldre webbläsare och språk i webbläsaren (Safari iOS, Firefox, auto-språkval) | 0 | Alla prov i Chromium/Playwright (k5 provade en engelsk locale). Safari/iOS och Firefox är inte provade av någon | medel |
| Ljud, musik och Tidsresenärens ljudeffekter | k3 nämner, ingen bedömer | k3 skriver själv "kan inte bedömas av agent" | låg |

### Kritiker med tunt täckningsfält

- **k5, k6, k7 (Nykomlingarna A/B/C) och k12 (Redaktören)**: tackning-fältet har bara yta och bedomt/bedomd: "ja" (i k5 "ja (sett)"), alltså ett kryss utan omdöme per yta (medianlängd 2-7 tecken på bedömningen). Det går inte att se vad som sågs bra eller dåligt på en yta utan att läsa fynden. Åtgärd: Låt dem fylla i "bedömt: vad, resultat: bra/fynd-id" i uppföljningen.
- **k16-en**: tackning är bara en lista med strängar (inget bedömt- eller bevisfält); formatet avviker från övriga 18. Åtgärd: normalisera schemat.
- **k16-en, k9, k10 (fyndlistor)**: k16-en-019 är ett "fynd" som säger "inga fynd", k9-007 är en lista över sådant som inte provats, k9-002/003/004 är designförslag och k10-027 en metarad: sex poster i fyndlistorna är inga fynd. Åtgärd: flytta bort icke-fynd före syntesen så att de inte räknas som brister.
- **ingen enskild kritiker skrev bara "ser bra ut"**: Alla 19 har fyllt tackning (11-21 rutor), men ingen har separat fält för funktioner: ytor och funktioner ligger blandade i samma lista. Åtgärd: lägg till "funktioner" som eget fält vid uppföljning.

### Övrigt om fyndlistorna

- 6 fynd har art "uppmatt" (utan ä) i stället för "uppmätt"; ett filter på "uppmätt" tappar dem. Fördelning: sett 141, uppmätt 135, uppmatt 6, gissat 19.
- Samma brist står hos flera kritiker (Sök gömd tre nivåer ned: k2-006, k5-003, k6-001, k8-005, k11-005, k13-002; fokusfälla: k2-002 och k8-002; ordet Fokus: k15-006 och alla fyra k16). De 301 fynden är inte 301 olika brister; synteskörningen bör slå ihop dem.
- Icke-fynd i fyndlistorna: k16-en-019 ("inga fynd"), k9-007 (ej provat), k9-002/003/004 (designförslag), k10-027 (metarad).

## 6. Hur pålitlig är varje kritiker?

| Kritiker | Betyg | Skäl |
|---|---|---|
| k1 Grafik | HÖG | Sju av sju stickprov stämmer på siffran (audit-summor, CSS-räkningar, kontraster, ΔE exakt). Två små brister: nio, inte sex, kategoripar under ΔE 26, och "inget under 12 px" gäller bara mobilen (15 textnoder under 12 px på dator). Värderingar ("leksak") är omdömen, inte mätning. |
| k2 Interaktion | HÖG | Tre av tre reproducerade i egen körning, tabellerna (23/32/0 utanför dialog) exakt lika. Tillbaka-bugg bekräftad. |
| k3 Rörelse | HÖG på siffror, MEDEL på relevans | Alla fyra stickprov stämmer (126 animationer, 3 601 s, 24 slag median 4,25 bilder/s). Men allt gäller dev-läget ?prova=animationer och är mätt i programvaru-GL, vilket kritikern själv säger. En siffra (403 anrop yta()) gick inte att återskapa (538). |
| k4 Formspråk | HÖG | Tre av tre stämmer; färgliteralerna i figurkoden avviker 3-4 % mellan egen räkning och påstående, kvoten mot övrig kod håller. Säger själv att 3D-figurerna inte syns i produktion. |
| k5 Nykomlingar A | MEDEL | Personorna är en agent som spelar 11- och 15-åring, inte användartest. Ett tryckantal är fel (17 mot 28-29 enligt egen logg). Övrigt stämmer; en bugg (hårdkodad svensk aria-text) bekräftad i koden. |
| k6 Nykomlingar B | MEDEL-HÖG | Zoom 150 %-bilden och Stor text-gränsen (900 px) bekräftade; rombstorlek stämmer på mobil. Agent-persona. |
| k7 Nykomlingar C | MEDEL-HÖG | Siffrorna är avlästa riktigt, men slutsatsen "motsäger sig själva" är för stark (grupper kan överlappa) och 62 %-andelen bygger på annan nämnare än sources.json. |
| k8 UX/tillgänglighet | HÖG, med ett felaktigt fynd | Fyra stickprov: 001 exakt, 004 stämmer bara med markörlagret på (ej "från sidans början"), 010 stämmer i storleksordning, 012 delvis fel: #y=abc blir startåret 1325 med ett besked i dag, inte 1 f.Kr. utan besked. |
| k9 Formgivaren | HÖG | Mätningar exakta (6 725 rader, 240 mono av 503, ΔE 15,6/8,9); skisserna ger 0 knappar under 44 px och ingen sidoscroll. Förslagen A/B/C är design, inte fynd. Före-sidan är en efterbildning (säger det själv). |
| k10 Slaktaren | HÖG på räkning, förslagen är omdömen | Nio stickprov: nästan allt stämmer (302/60 850/4,62 MB, 22/33/8 teman/turer/förval, 12 bildlager). Fel: 77,9 MB, inte 78,6; 173-nåbara-filerna gick inte att återskapa exakt; 82/102 kontroller bygger på en smalare definition än k2:s 124/129. |
| k11 Informationsarkitekten | HÖG | Tre av tre exakta (111 val, 20,8 % täckning, 69 av 106 kort). |
| k12 Redaktören | HÖG | Fyra av fyra exakta på ord- och nyckeltal; tre bevisfiler hänvisas till men saknas (m5, m17, css-rorelse). Rubriken "20 procent över 40 ord" är tvetydig men siffran stämmer. |
| k13 Benchmarkaren | LÅG-MEDEL | Ingen konkurrent kördes; Chronas, GeaCron och Timelapse gav tomma skal. 4 av 10 fynd är gissat. Rubriken "ingen jämförd tjänst gör det" är ett negativt allmänpåstående utan stöd; "37 %" och "116 quizrader" gick inte att spåra. Seterra-uppgiften (12 språk, 400+ quiz) stämde. |
| k14 Läraren | HÖG | Fyra av fyra exakta (21 lektioner, 101 frågor, 32 med facit, 11 av 12 uppdrag). |
| k15 Språkgranskaren | MEDEL-HÖG | Kärnfynden stämmer (Fokus, Följ, sprak.json, apostrofer). Två felaktiga siffror: nämnaren 321 (verkligen 83 citat, vilket gör luckan 40 % i stället för ~10 %) och 89 svenska ” (30). |
| k16-de Tyska | HÖG | Tre av tre reproducerade, inklusive årtalsrutan som avvisar "44 v. Chr." i egen körning. |
| k16-en Engelska | HÖG | Tre av tre stämmer; rotorsaken till "More" är att den svenska källsträngen själv säger "Mer" medan menyn heter Meny (ingen översättningsbrist). |
| k16-es Spanska | MEDEL-HÖG | Textfynden bekräftade; omdömen om språkbruk (coger, regionala ord) kan jag inte avgöra och de är obelagda utan modersmålsläsare. |
| k16-fr Franska | HÖG | Fyra av fyra textfynd stämmer; språkomdömen (idiom, tu/vous-bruk) ej verifierade av mig. |

## 7. Slutsats

Siffrorna är genomgående pålitliga: av 74 stickprov stämde 57 exakt, 10 delvis, 4 hade en rättningsbar siffra och 3 var motsagda eller överdrivna. Inget stickprov visade påhittade siffror eller bevis som saknas, men tre fynd (k8-012, k13-003, k5-002) bör rättas före syntes och k13 bör inte användas som underlag för "unikt" utan ny körning. Täckningen är bred på ytor men tunn på verkliga enheter (GPU, skärmläsare, Safari), översatta händelsetexter och felvägar.

Förbehåll i min egen revision: språkliga omdömen (idiom, tilltal, regionala ord) i k15 och k16 kan jag bara kontrollera mot förekomst i datan, inte som språkbruk. Jag har inte kunnat köra riktig GPU eller skärmläsare. Webbläsarkörningarna är gjorda i Chromium (programvaru-GL) mot en lokal server på port 8830, som jag har startat och stänger efter revisionen.
