# Loggor och ikoner som saknas (ikoner, 2026-12-21)

> Del av [rutor, menyer och ikoner 2026-12-21](../2026-12-21-rutor-menyer-ikoner.md). Granskat på `main` 9899e3033 av en agent. Fynden är hypoteser tills riktiga användare bekräftar dem. Skärmbilderna ligger på grenen `skarmbilder` i `textgranskning-2026-12-21/`.


Granskat: `index.html` (head, sidhuvud, menyer), `img/`, `css/style.css`, `js/model.js`, Hjälp, Om projektet, Källor, `affisch-a.html`. Bilder (finns också längst ned): [d1.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-d1.webp) (dator, sidhuvud), [d3.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-d3.webp) (Mer-menyn, bara text), [d4b.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-d4b.webp) (Markörer i Hjälp), [m2a.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-m2a.webp) (mobilmenyn), [a.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-a.webp) (affischen).

## Inventering

| Del | Finns | Saknas |
|---|---|---|
| Logotyp i sidhuvudet | Bara texten "Historia-globen" i IM Fell (`h1.brand`, 22 px). Ingen bild (d1) | Märke, i hela appen |
| Logotyp i Om projektet, Källor, Hjälp, affisch | Nej. Affischen har bara versalraden "HISTORIA-GLOBEN" (a) | Märke eller ordbild |
| Favicon | `favicon.svg` (vindros på pergament, rx 14), `favicon-32.png`, `apple-touch-icon.png` 180 px | 16, 48, 192, 512 px och maskbar ikon; `favicon.ico` |
| Webbmanifest / PWA | Inget `manifest.webmanifest`, ingen `theme-color` | Allt för "Lägg till på hemskärmen" |
| Delningsbild | `og:*` utan `og:image`; `twitter:card` är `summary` utan `twitter:image` | Bild 1200x630 |
| Ikoner i knappar | Se nedan | Se nedan |
| Händelsemarkörer | 76 SVG i `img/icons/` (24x24, linje 1,6, färg `#ecdfc2`, rundade ändar) | Se K-03 |
| Andra tjänsters loggor | Inga. Ko-fi, GitHub, Wikimedia, Wikidata är ren text med ↗ | Beslut: inga loggor (I-10) |

Knappar med ikon i dag: språk (jordglob, 16 px, linje 1,1), Hoppa till år (penna), zoomkarta (hela världen), Bjud på kaffe (kopp), Spela (fylld triangel). Allt annat är bara text: alla 15 poster i Mer-menyn (d3, m2a), Glob/Platt karta, Teman, Sök och följ, Turer, Lager, Jämför, Samtidigt, Händelser, Stäng. Några bara symbol utan text: `+`, `−`, `?` (regionhjälpen), `×` (stäng, 18 paneler), `−1/+10`. Tre stilar blandas: ritade SVG (linje 1,1 till 1,6, både `currentColor` och fast färg), Unicode-tecken (&#9654; i Spela/Fortsätt/Spela klart, `★` i turmärken, `↗`, `←`, `×`, `+`, `−`) och en CSS-ritad chevron och trepunkt (`.more-chev`, `.extra-dots`). Spelaren har SVG-triangel i `#btn-play` men tecknet &#9654; i `#focus-action`, `#pause-go`, `#wp-finish`.

Aria: ikonknapparna har `aria-label` (språk, spela, zoom, ?, ×). Bra. Men `#btn-events` (text + "av"-pastill) och några knappar har långa dynamiska etiketter; det är textgranskarnas område, inte ikonernas.

## Fynd

**I-01 Ingen logotyp eller märke (hela appen). Allvar 2, kostnad medel, kräver människa.**
Sidhuvudet är bara text (d1). Favicon-vindrosen används inte i appen, så ikonen i fliken och sidan visuellt inte hänger ihop. Varumärket syns inte i Om projektet, Källor, affisch, QR-ark eller utskrift. Förslag: använd vindrosen i favicon som märke. Ett första steg utan ny ritning: lägg `favicon.svg` (förenklad, 28 px) till vänster om namnet i `.brand`, `aria-hidden`, och använd samma märke i affischens rubrikrad och i Om projektet. Det ger en logotyp utan att något nytt ritas. En riktig logotyp eller ordbild (Fell med märket) är ett människoarbete: DasKrokodil eller en formgivare får avgöra form och licens. Hör inte till #4262. Obs: på mobil döljs `.brand` helt (css rad 3735), så märket måste få en egen mobilplats eller utebli där.

**I-02 Ingen delningsbild (`og:image`, `twitter:image`). Allvar 3, kostnad liten, delvis människa.**
Länken ser tom ut i chattar och sociala medier trots att "Dela" är en egen knapp. Förslag: en bild 1200x630 WebP/PNG (under 300 kB) i `img/`: bilden på globen med årtalet, tagen ur appen med Playwright (agent kan göra det, men motivet ska godkännas av DasKrokodil). Lägg `og:image`, `og:image:width/height`, `og:image:alt`, `twitter:image`, byt `twitter:card` till `summary_large_image`. Absolut URL på `historiagloben.se`. Samma i `affisch-a.html` bara om den ska delas (den har `noindex`).

**I-03 Inget webbmanifest, ingen `theme-color` (mobil). Allvar 2, kostnad liten.**
Sidan går inte att installera som app och adressfältet på Android är vitt mot mörkt tema. Förslag: `manifest.webmanifest` (name, short_name "Historia-globen", `start_url` "/", `display` "standalone", `background_color` och `theme_color` = nattfärgen ur `:root`, ikoner 192 och 512 plus `purpose: maskable`), `<link rel="manifest">` och `<meta name="theme-color">`. Ingen service worker behövs för att få installationsikonen på de flesta; offline är ett separat beslut (ny arkitektur, fråga). Ikonerna renderas ur `favicon.svg` (agent kan göra det med Playwright eller en SVG-till-PNG-körning, inga nya beroenden i appen).

**I-04 Faviconen saknar storlekar och ser inte maskbar ut. Allvar 1, kostnad liten.**
Bara 32 px och 180 px PNG samt SVG. Rundad pergamentruta (rx 14) fungerar i flik men apple-touch-icon får av iOS en egen rundning ovanpå. Förslag: gör `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (vindrosen mindre, med minst 20 % marginal, fylld bakgrund utan rundning) och en `favicon.ico` (16/32/48) för äldre webbläsare och RSS-läsare. Se till att apple-touch-icon har heltäckande bakgrund utan rundade hörn.

**I-05 Mer-menyn och Meny på mobil är bara text, 15 poster utan igenkänning (d3, m2a). Allvar 2, kostnad medel. Hör till #4262.**
Bekräfta bara listan åt #4262, se "Ikoner till #4262" nedan. Extra: lägg även ikon på de tre synliga kategoriknapparna Samtidigt och Turer (#4261) så att de skiljer sig från vy-knapparna.

**I-06 Tre ikonspråk blandas. Allvar 2, kostnad liten (regler) och medel (ersättning).**
Linje 1,1 (språk), 1,3 (penna, kopp), 1,6 (händelseikoner) och fylld (spela). Storlek 14, 16, 17 px. Tecken som &#9654;, `★`, `×`, `−` renderas olika per enhet och typsnitt (&#9654; kan visas som emoji på iOS). Förslag: en liten regel i CSS-variabler: `--icon-size: 18px`, `--icon-stroke: 1.5` (på 24-rutan), `currentColor`, `stroke-linecap/linejoin: round`, `fill: none`. Alla nya UI-ikoner följer den. Byt &#9654; i text till samma SVG-triangel som `#btn-play` så att Spela ser lika ut överallt. Händelseikonerna får behålla fast färg, men UI-ikonerna ska ärva textfärg.

**I-07 Stäng-knappen är tecknet `×` i 18 paneler utan gemensam form. Allvar 1, kostnad liten. Hör till #4210 (gemensam panelmall).**
Ersätt med en SVG (två linjer, 24-ruta) i den gemensamma mallen. Behåll `aria-label`. Träffyta minst 44 px (på dator ser `.panel-x` ut som 32 px i d4b).

**I-08 Symbolförklaringen "Markörer, klungor och religioner" ligger gömd och visar bara ett exempel per rad (d4b). Allvar 2, kostnad medel.**
Förklaringen ligger i Hjälp, hopfälld, tredje underrubriken. Den förklarar medaljen och bågen, men det finns ingen teckenförklaring för kategorifärgerna och kategorisymbolerna (14 kategorier, `CATEGORIES` i `model.js`). Förklaringen om att "Symbolen och den inre färgen visar kategori" saknar svar på vilken symbol som är vilken kategori. Förslag: en rad med de 14 kategorierna (färgprick plus symbol plus namn) som ett rutnät i samma sektion, genererat ur `CATEGORIES` och `CAT_ICON` (ingen ny data). Lägg även en genväg "Vad betyder symbolerna?" från kategorifiltret i Lager eller Händelser.

**I-09 Kategorier saknar symbol: 5 av 14 har ingen alls, 5 delar färg med en form och flera delar ikon (`CAT_ICON`, `CAT_SHAPE`). Allvar 2, kostnad medel, ny ikon ger ny filbas (kräver ok då kategorier/utseende rörs).**
`CAT_ICON` täcker krig, civilisationer, religion, vetenskap, upptäckter, kultur, rymden, ekonomi (samma `ship` som upptäckter!), klimat. Saknar: natur, människans ursprung, sport, hälsa, katastrofer. Ekonomi och upptäcktsresor delar skeppet, vilket gör dem omöjliga att skilja på symbolen. Förslag på nya linjeikoner (24-ruta, 1,6 linje, samma stil som `ship.svg`): `leaf.svg` (natur: ett blad med mittnerv, två kurvor), `footprint.svg` eller `hand-print.svg` (människans ursprung: ovalt fotavtryck med fem prickar), `laurel.svg` (sport: två lövgrenar runt en cirkel), `cross-pulse.svg` (hälsa: ett plus med en puls som går igenom, men inte Röda korset: utan rektangulär korsform, rund och mjuk), `flame-crack.svg` (katastrofer: en låga eller ett sprucket berg: triangel med sicksackspricka), `coins.svg` eller `scales.svg` (ekonomi, byt bort `ship`: tre staplade ovaler, eller en balansvåg med två kors i vågskålarna). Observera att `CAT_SHAPE` redan löser färgblindhet med former (#1931); symbolerna är då en andra kodning, inte en ersättning, och de nya ikonerna ska vara tydliga vid 11 px (som `image` i `.hm`). Prova alla vid 11 px innan de godkänns.

**I-10 Andra tjänsters loggor: inga, och det är rätt. Allvar 1, kostnad ingen. Behöver beslut om policy.**
Ko-fi, GitHub, Wikimedia Commons och Wikidata länkas som text med ↗ (sources.js, panel.js). Det är bra: varumärkena (Ko-fi, GitHub Octocat, Wikimedia, Wikidata) har egna användningsregler, och Wikimedias logotyper och Wikidata-märket är inte fritt licensierade på samma sätt som innehållet (Wikimedia Foundations varumärkesregler kräver tillstånd för användning i en annan tjänst än en rak länk till dem). GitHubs logotyper får användas för att länka till GitHub enligt deras riktlinjer, men inte ändras. Ko-fi tillhandahåller en knappdesign. Förslag: lägg INTE in tredjeparts-loggor, rita i stället en neutral "extern länk"-ikon (se E-02 nedan) och en generell "källa/bok"-ikon. Om DasKrokodil vill ha loggor: kontrollera varje varumärkesregel i förväg och lägg dem i `THIRD-PARTY-NOTICES.md`. Kaffeikonen (en egen kopp) är redan egen och kan stanna.

**I-11 Spela och steg har blandad form. Allvar 1, kostnad liten.**
`#btn-play` använder SVG, `#focus-action`/`#pause-go` tecknet &#9654; (emoji-risk på iOS). Pausikonen byts med `play-icon` i JS. Förslag: en liten delad `icons.js` med fyra former (play, pause, step-back, step-forward) som SVG-strängar och som används överallt.

**I-12 Affischen och utskrifter har ingen logotyp och rubrikraden är en liten versalrad (a). Allvar 1, kostnad liten (efter I-01).**
Lägg märket före raden "HISTORIA-GLOBEN" ([a.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-a.webp)) och en rad med adressen `historiagloben.se` i foten, så att en utskriven affisch går att hitta tillbaka till. Kontrollera att SVG-märket skrivs ut utan bakgrundsgrafik (affischen säger redan att man ska slå på det).

**I-13 `lang-globe`, `year-pen`, `support-cup`, `flat-reset` är separata inlinade SVG med olika klasser. Allvar 1, kostnad liten.**
Samla i en `img/ui/`-mapp (eller `<symbol>`-blad i `index.html`) med `<use href="#i-...">` så att ikonerna kan bytas på ett ställe. Inget byggsteg behövs, bara en SVG-fil med `<symbol>` som inlinas.

**I-14 Fontsladdning från Google Fonts trots att `fonts/` finns. Allvar 1, kostnad liten. Utanför mitt område, bara nämnt.**
`index.html` hämtar IM Fell, Instrument Sans och IBM Plex Mono från `fonts.googleapis.com` men `fonts/` med OFL-filer ligger i repot. Ikon- och logo-arbetet (särskilt märket i Fell) beror inte på det, men ett märke som är text i en font bör vara en SVG-kurva. Se arkitektur: kontrollera i annat spår vilket som gäller.

## Ikoner till #4262 (stora knappar med ord och ikon)

Alla ritas som egen SVG i repot, 24x24, `fill:none; stroke:currentColor; stroke-width:1.5; round`, i `img/ui/<namn>.svg` eller som `<symbol>` i ett inlinat blad. Inga bibliotek. Fri licens för formerna: de ritas om från grunden, ingen kopia av Material, Feather eller liknande (de är fria, men vi undviker blandade stilar och spårbarhet).

| Knapp | Ikon (beskrivning i ord) |
|---|---|
| Samtidigt | Två små cirklar bredvid varandra på en gemensam vågrät linje, med en lodrät streck genom båda (samma tid, olika platser) |
| Händelser | En ring med en prick i mitten (markör), likt kartnålens medalj |
| Teman | Tre staplade rader, vänsterställda, med en liten prick före varje rad (lista med ämnen) |
| Sök och följ | Förstoringsglas (cirkel och snedstreck) med en liten pil som pekar från glaset |
| Turer | En slingrande streckad linje mellan två prickar, den ena med flagga |
| Lager | Tre staplade romber eller papper (tre platta parallellogram över varandra) |
| Jämför | Två halvcirklar med ett lodrätt streck emellan (det befintliga reglaget mellan två år) |
| Glob / Platt karta | Cirkel med en lodrät ellips och en vågrät linje (glob); en rektangel med samma linjer (karta) |
| Upptäcktsresor | Befintliga `ship.svg` återanvänds |
| Mer / Meny | Tre prickar (finns, som CSS) eller tre streck (hamburgare) som SVG, byt CSS-ritningen |
| Hjälp | Cirkel med frågetecken (ritas som linje, inte tecken) |
| Kom igång | En liten flagga eller en pil som går in i en port |
| För lärare | Tavla: en rektangel på två ben med en rad kritlinje |
| Källor | Uppslagen bok eller ett papper med en bockruta (finns delvis som `book.svg`) |
| Om projektet | Cirkel med ett litet "i" (punkt över ett streck) |
| Dagens citat | Två citattecken som ritade kommatecken (inte typsnittets tecken) |
| Inställningar | Tre vågräta reglage (streck med en rund knopp på varje, olika lägen) |
| Dela | En rund punkt med två linjer ut till två andra punkter (nätverk), inte pilen uppåt ur fyrkant |
| Lämna förslag | Pratbubbla med ett litet plus |
| Börja om från början | Cirkelpil som går motsols |
| Extern länk (↗) | Fyrkant med en pil ut från övre högra hörnet, ersätter tecknet ↗ |
| Stäng | Två korsade linjer |

Regler för ikonerna: samma 24-ruta och linje, placeras till vänster om ordet, `aria-hidden="true"`, ordet bär namnet (ingen ikon utan ord, som #4262 redan beslutat). På mobilen räcker ikonen med 20 px. Prova med färgblindsimulering inte nödvändigt här eftersom ordet står bredvid.

## Måste göras av en människa
1. Logotyp eller ordbild (I-01), om det ska vara mer än vindrosen. Slutlig form och godkännande.
2. Godkänna motivet för delningsbilden (I-02) och om bilden ska bytas efter säsong.
3. Besluta om tredjepartsloggor (I-10), vilket kräver att varumärkesreglerna läses.
4. Godkänna nya kategorisymboler (I-09): rör kategoriernas utseende och kräver ok enligt CLAUDE.md.

## Prioritetslista (det som saknas)
1. Delningsbild och `twitter:card` stor (I-02)
2. Ikoner till #4262 plus en gemensam ikonregel (I-05, I-06, I-13)
3. Märke/logotyp i sidhuvud och Om projektet (I-01)
4. Webbmanifest, `theme-color` och ikoner 192/512/maskable (I-03, I-04)
5. Symbolförklaring för kategorierna (I-08) och saknade kategorisymboler (I-09)
6. Gemensam stäng-ikon (I-07, via #4210) och spelaformer (I-11)
7. Märke och adress på affisch och utskrifter (I-12)
8. Beslut om tredjepartsloggor (I-10)

## Topp 5
1. I-02 Delningsbild saknas helt (liten kostnad, allvar 3).
2. I-05/I-06 Ikoner till #4262 med en gemensam stil och storlek (tabellen ovan); idag tre stilar och bara text i 15 menyposter.
3. I-01 Ingen logotyp eller märke; vindrosen i favicon kan återanvändas i sidhuvud, Om, affisch.
4. I-03/I-04 Inget manifest, ingen `theme-color`, få favicon-storlekar.
5. I-08/I-09 Ingen teckenförklaring för kategorisymbolerna, 5 av 14 kategorier saknar symbol och ekonomi delar skepp med upptäcktsresor.

## Skärmbilder

![ikoner a.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-a.webp)

![ikoner d1.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-d1.webp)

![ikoner d3.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-d3.webp)

![ikoner d4b.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-d4b.webp)

![ikoner m2a.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/ikoner-m2a.webp)
