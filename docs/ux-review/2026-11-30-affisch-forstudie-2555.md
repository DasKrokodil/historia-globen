# Affischen: förstudie med UX- och lärarperspektiv (#2555)

**Rekommendation:** välj A, en ljus jämförelseaffisch med sex numrerade händelser och en mindre orienterande karta. Börja med ett utskrivbart A4-blad; erbjud A3 med samma innehåll. Behåll affischen som tillval. Bygg inget innan DasKrokodil valt förslag.

Studien är gjord av Codex på `038390a4`, efter [DasKrokodils ja](https://github.com/DasKrokodil/historia-globen/issues/2555#issuecomment-7277923168). UX- och lärarperspektiven är analyslinser, inte intervjuer eller en genomförd klasspilot. Inga nya historiska uppgifter föreslås. Skissernas texter är platshållare.

## Observerat och mätt

[Den faktiska nulägesexporten](https://github.com/DasKrokodil/historia-globen/blob/9534ee40/issue-2555/hg2555-baseline-1000.png) och [mätvärdena](https://github.com/DasKrokodil/historia-globen/blob/9534ee40/issue-2555/metrics.json) finns på grenen skarmbilder. [PNG-förhandsvisningar av de tre skisserna](https://github.com/DasKrokodil/historia-globen/tree/9534ee40/issue-2555) kan öppnas utan SVG-stöd.

En faktisk PNG-export via Affisch i Chromium, år 1000, har jämförts med [poster.js](../../js/ui/poster.js) och [citation.js](../../js/ui/citation.js). Exporten är 3508 × 2480, med åtta händelser i två kolumner och fyra rader. Kartan tar 3200 × 1600 bildpunkter; listan får 260 bildpunkter i höjd, alltså 65 per rad. Rubrikens baslinje ligger 48 bildpunkter ned i raden och ortens 82, redan utanför radens höjd. Skriften radbryts inte i händelselistan.

Mätningen av samma strängar med Chromiums canvas ger **18 bildpunkters överlapp** mellan föregående ort och nästa rubrik i det värsta radparet. Det är en mätning i den här miljön: Google-typsnitt var spärrade och reservfont användes. Det exakta överlappet kan ändras med typsnitt; den fasta geometrin är ändå för trång. Detta blockerar läsbarheten (M1, M3).

Vid anpassning av hela bilden till liggande A4 motsvarar 48/30/18 bildpunkter ungefär 11,5/7,2/4,3 punkter för rubrik/ort/källtext. Det är en geometrisk beräkning, inte en fysisk utskrift. Särskilt källorna får för lite plats. Långa webbadresser ligger i samma täta textmassa, utan tydlig koppling till ett händelsenummer (M2). Kartan visar dessutom fler historiska ytor än de åtta händelser som listan förklarar. Att den blir rörig är en UX-bedömning, inte ett kvantifierat användarfynd.

## Tre alternativ

| Förslag | Användning och innehåll | Fördel / begränsning |
|---|---|---|
| **A: [Vad hände samtidigt?](affisch-2555/a-samtidigt.svg)** | Sex händelser från ett valt år, numrerade på en liten karta och i sex luftiga rutor. Kort förklarande mening och källnummer per ruta. | Förstärker samtidighet och ett uttalat urval (M1, M4). Kräver ett medvetet urval; de sex första posterna är ingen garanti för global bredd. **Rekommenderas.** |
| **B: [Två platser, samma tid](affisch-2555/b-jamforelse.svg)** | Två stora paneler med två händelser vardera och en jämförelsefråga. Främst A3 eller lärarledd visning. | Större text och en avgränsad uppgift. Smalare geografiskt urval måste framgå; två platser får inte presenteras som hela världen. |
| **C: [Ett tema genom tiden](affisch-2555/c-temablad.svg)** | Fyra stopp i tidsföljd med plats, tidsspann och källnummer. Fristående temablad. | Stöder lektionsförberedelse men svarar på en annan fråga än samtidighet. Bör heta temablad och senare återanvända ett befintligt tema, inte skapa ännu ett urvalssystem. |

Alla tre SVG-skisser har A4-format, titel och alternativbeskrivning. De är **layoutförslag, inte färdiga affischer**: inga historiska exempel, geografiska lägen eller nya källuppgifter har hittats på. En ljus utskriftsyta föreslås för läsbarhet och mindre färgytor; webbens mörka tema ändras inte. Klassrumsvägg på långt läsavstånd behöver en egen prövning, även i A3.

## Lärarperspektiv och antaganden att pröva

Hypotesen är att A kan hjälpa åk 4–6 att hitta två numrerade händelser och beskriva vad som pågick samtidigt. Använd du-form, konkreta frågor och högst en kort mening per ruta. För åk 7–9 kan frågan handla om vad källorna visar och vilka slutsatser man inte kan dra. Ingen koppling till specifika kunskapskrav i Lgr22 hävdas här.

Källor och osäkerhet ska följa varje händelse: behåll »cirka«, intervall och eventuella motsägelser. Samtidighet får inte antyda orsakssamband. Ett tunt eller ensidigt år ska ge färre kort med förklaring, inte fyllas med påhittat innehåll. En elev ska kunna använda bladet utan mobil eller QR-läsare. Historiskt urval och formuleringar behöver granskas när ett verkligt innehåll väljs; denna studie godkänner inget nytt faktainnehåll.

Antagandena stämmer med mål M1–M4 och personornas uttalade osäkerhet i [användardokumentet](../produkt/02-anvandare-och-intressenter.md). De behöver prövas med lärare och elever. De är inte observerade undervisningsresultat.

## Teknik, språk, källor och tillgänglighet

Föreslagen byggväg efter beslut: behåll det gemensamma händelseurvalet, men skapa en separat **HTML-utskriftsvy med riktig text och länkar**, print-CSS för A4/A3 och en orienterande kartbild från befintlig rendering. Då kan text radbrytas, väljas och läsas med hjälpmedel. Ingen backend eller nytt beroende behövs för förslaget. Nuvarande PNG kan vara sekundär nedladdning, men är inte ett tillgängligt textdokument. Ingen PDF-motor, QR-generator eller ändring av klotets ritväg ingår.

Rikta in A4 på cirka 12–14 punkters brödtext och minst 9–10 punkter i en läsbar källförteckning; mät och provskriv innan detta godtas. Källnummer ska gå att följa till titel och full adress i samma utskrift eller en uttryckligen inkluderad bilaga. En kort länk tillbaka till globen kompletterar detta. QR är en möjlig senare genväg, aldrig enda källvägen. Ange språk, valt år, exportdatum och dataversion så att ett gammalt blad går att förstå även efter en uppdatering.

Översätt produkttext till alla fem språk vid ett eventuellt bygge. Prova långa franska/tyska titlar, reservspråk och text som blir två eller tre rader; kapa inte bort datum eller osäkerhet för att rymmas. Visa förhandsgranskningen som en kolumn vid 400 px och bevara utskriftens läsordning. Tangentbord och skärmläsare ska nå exportval, händelser och källor utan att behöva tolka en bild. Färg får inte ensam koppla karta till text.

Licenser ska läsas från befintliga käll- och bildposter och redovisas per materialslag. Den nuvarande generella raden »Data: CC BY 4.0« ersätter inte en eventuell kart- eller bildkredit. Förslagen kräver inga nya bilder eller datakällor. Ingen juridisk bedömning av nya licenser görs här.

## Föreslagna steg efter DasKrokodils val

Detta är förslag att lägga i backloggen, **inga nya issues har skapats**.

1. **Urval och exempelblad:** pröva A med ett rikt år, ett tunt år och ett osäkert tidsspann; kontrollera fakta och bredd. Låt en lärare prova om uppgiften går att förstå. Bedömning: 0,5–1 arbetsdag, plus återkoppling.
2. **Utskriftslayout och källor:** HTML/print-CSS, radbrytning, källnummer, A4/A3 och alla språk. Samordna med befintlig affisch i `poster.js`, inte kartbasstudierna #2509/#2556. Bedömning: 1–2 arbetsdagar efter fastställt innehåll.
3. **Verifiering:** provutskrift A4/A3, gråskala, fulla källor utan nät, 400 px, tangentbord och skärmläsare; kontrollera 0/1/6 händelser och långa översättningar. Bedömning: 0,5–1 arbetsdag plus tid för klasspilot.

Tiderna är grova planeringsantaganden. **Beslut som återstår:** A, B, C eller pausad affischfunktion. Rekommendationen är A för en första begränsad prototyp, med B som senare lärarval. Rapporten godkänner inte bygget.
