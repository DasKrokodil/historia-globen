# C1 Rötterna (#4697)

Skiss: [c1-rotterna.html](c1-rotterna.html). Orden, förklaringarna och källorna kommer ur `data/ord.json`. Inget ljud finns ännu.

## Idé

Språkens släktträd är ett rotsystem under en jordyta, ritat som ett kopparstick. Familjen är rothalsen vid ytan, grenen är en grov rot och språket en fin rot. Jorden är samtidigt natthimlen. I varje rotspets sitter en knopp. När man trycker slår den ut till en stjärna och ordet kommer fram.

De två sorternas släktskap har var sitt uttryck:

| | Språkens släktskap | Ordens släktskap |
|---|---|---|
| Form | krökta rötter som smalnar av | raka, tunna linjer mellan stjärnor |
| Färg | dämpad, skuggad med streck | ljus mässing |
| Syns | alltid | växer fram med orden |

Uraliska har en egen stam. Rötterna stannar på var sin sida och når aldrig varandra. På mobil har uraliska dessutom en egen jordyta.

## Utforska

1. Det svenska ordet är framme från början, och de andra fyra är knoppar.
2. Ett tryck visar ordet och lyser upp roten från familj till språk. Raden längst ned säger hur ordet är släkt.
3. När två släktord är framme dras linjen mellan dem.
4. När alla är framme står det i text vad bilden visar, till exempel att *hund* och *chien* hör ihop över grengränserna. Meningarna räknas fram ur grupperna och grenarna.

"Visa alla" gäller även när man byter betydelse, tills man trycker "Börja om". Den som bara vill slå upp slipper alltså trycka fram varje ord igen.

**Lånet** *собака* går till en ring på gruppens linje, inte till *chien*. Linjen dras först när hela gruppen är framme. Att lånet anses komma från iranska språk står i förklaringen, som är källans.

**Stjärntecknen** skiljer sig också i form: fylld stjärna för samma ursprung, tom stjärna för lån och prick i ring för annat ursprung.

## Tangentbord och skärmläsare

- Ordvalet är ett tabbstopp och alla knoppar tillsammans ett. Pilarna flyttar mellan språken, Enter visar ordet.
- En knopp heter "Visa ordet på franska". Ett framtaget ord heter "chien, franska, samma ursprung".
- Statusraden säger ordet, släktskapet och hur många ord som är framme.
- Hela bilden är dold för skärmläsare. "Trädet och alla ord i text" ger samma innehåll som lista.
- Med minskad rörelse visas slutläget direkt.

## Mobil

Bilden är omritad, inte förminskad. Stammen går ned längs vänsterkanten, sidorötterna viker av åt höger och varje språk har en egen rad. Raden med det valda ordet ligger kvar längst ned på skärmen medan man utforskar.

## Styrkor

- Trädet och stjärnbilden är en och samma bild, och trädet går att följa från familj till språk.
- Skissen har en egen karaktär, men använder bara appens färger och typsnitt.
- Rötterna ritas i kod med fast slumpfrö. De blir likadana varje gång, och det behövs inga bildfiler.

## Svagheter

- Rötter kan läsas som djup i tid. Texten säger emot det, men under bilden, så alla kommer inte att läsa den.
- Rötter går nedåt och blir finare, medan "rot" i språkhistoria brukar betyda ursprunget. Här är alltså familjen uppe vid stammen och språken nere i spetsarna.
- Smårötterna är dekoration, men kan tas för språk utan namn.
- När fler än två ord hör ihop går linjerna kortaste vägen. Vid *stjärna* på dator utgår alla tre från svenskan, som inte är källa till de andra.
- På mobil saknas linjen till hindi vid *stjärna* tills franskan är framme, eftersom den annars skulle gå genom en text. Släktskapet står då i raden under. När alla ord är framme är alla kopplade.
- Engelska står före svenska i trädet. Det är valt för att linjerna ska gå fria.
- På mobil är trädet högre än skärmen, så finska kräver rullning.

## Fler ord och språk

- **Cirka 20 ord:** trädet påverkas inte. Ordvalet behöver delas i ämnen. Nya kombinationer av språk måste provas, så att linjerna går fria.
- **Fler språk:** datorn rymmer ungefär nio. Varje nytt språk behöver en plats som ritas in för hand, på dator och mobil. Mobilen växer med en rad per språk.

## Byggkostnad: medel till stor

- `js/`: en ny modul för rotsystemet (cirka 150 rader i skissen) och ny uppritning i `js/sprakbord.js`.
- `css/`: nytt för panelen. Datorformen kräver minst 1 040 px. En smalare panel får mobilformen.
- `data/`: familj och gren per språk, med Glottolog i `data/sources.json`. Det ändrar datamodellen.
- `data/ui/`: nya texter på fem språk. De uträknade meningarna behöver böjas per språk.

## Kontrollerat

I Chromium: alla sju ord på 1280, 1060, 400 och 360 px. Ingen text krockar och ingen linje går genom ett ord när alla ord är framme. Tryckytor, sidledsrullning, konsolfel, externa anrop, tangentbord och animationens slutläge är också kontrollerade. All text har minst 4,5:1 i kontrast mot den ljusaste bakgrundsfärgen (`--ocean`), räknat i start- och slutläget för *hund*. Text som ligger över själva rötterna är inte mätt.

## Inte kontrollerat

- Riktig skärmläsare, riktig telefon, Safari och Firefox.
- Hur snabbt rötterna ritas på en äldre telefon.
- Appens dialogruta och andra gränssnittsspråk än svenska.
- Om besökare tolkar djupet som tid. Det bör provas på några personer före bygget.
