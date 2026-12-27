# Språklabbet: tre sätt att utforska (b-skisserna)

Skisser till #4697, #4698 och #4666, 2026-12-24. Orden, förklaringarna och källorna kommer ur `data/ord.json`, språkens indelning ur `gemensam/skiss.js`. Inget ljud finns ännu, så ljudknapparna visar bara läget.

**Förstahandsval: B2, Trädet och rötterna.** Det är den enda av skisserna som visar språkens och ordens släktskap i samma bild. Att hund och chien hör ihop tvärs över grenarna, medan hund och dog inte gör det, syns utan att man läser en förklaring. Gissningen i B3 kan läggas till senare som ett eget läge.

| | B1 Stjärnbilden | B2 Trädet och rötterna | B3 Gissa först |
|---|---|---|---|
| Börjar i | ordet | trädet: familj, gren eller språk | en fråga |
| Fil | `b1-stjarnbilden.html` | `b2-tradet.html` | `b3-gissa.html` |
| Byggkostnad | medel | medel till stor | medel |

## Gemensamt

- **Tecken, inte bara färg:** samma ursprung, släkt genom lån och annat ursprung skiljs åt med heldragen linje, streckad linje och ingen linje, eller med rubriker i text.
- **Luckor:** varje ord finns på fem av sju språk. Resten står som "inget ord här ännu".
- **Uttal:** spanska och finska visar "ingen inspelning" i stället för en knapp.
- **Trädet:** har länk till Glottolog (CC BY 4.0) och säger att det är förenklat och inte visar hur grenarna är släkt inbördes. Notisen om omstridda fall är en platshållare tills en källa är öppnad.
- **Tangentbord:** ordvalet är ett enda tabbstopp. Pilarna byter ord, även om listan växer.
- **Skärmläsare:** varje byte ger en kort mening i en statusrad, inte hela listan.

## B1 Stjärnbilden

**Idé:** ord med samma ursprung bildar en stjärnbild. Man hoppar från ord till ord.

**Flöde**
1. Välj betydelse, till exempel hund. Fem ord visas på kartan.
2. Tryck på ett ord. Bredvid kartan (under den på mobil) står ursprung, förklaring och källa.
3. Lyssna på ordet, eller på släktorden i rad.
4. "Se franska i språkträdet" fäller ut trädet med språkets alla ord. Ett tryck på en betydelse där leder tillbaka till kartan.

**Tangentbord:** Tab till ordvalet, Tab till kartan, pilar mellan de fem orden. Vid hopp till trädet och tillbaka följer fokus med.

**Skärmläsaren hör:** "chien, franska. Samma ursprung." och sedan förklaringen. "Alla förklaringar" ger samma innehåll som vanlig text.

**Styrkor:** passar observatorietemat bäst och är lätt att förstå. Den är också kortast på mobil.

**Svagheter:** trädet ligger undangömt. Man läser en förklaring i taget. Avstånden på kartan betyder ingenting, men kan uppfattas så.

**Vid cirka 20 ord:** kartan påverkas inte, eftersom den visar ett ord i taget. Ordvalet blir ungefär sex rader på mobil och bör då delas i ämnen eller bli en meny.

**Bygge, medel**
- `js/sprakbord.js`: `visa()` ritar kartan med fasta platser per gruppstorlek; ny läsruta och nytt träd.
- `css`: kartan och läsrutan. Platserna klarar i dag en grupp med två till fyra ord; två sådana grupper i samma ord kräver fler mallar.

## B2 Trädet och rötterna

**Idé:** trädet står still och orden byts. Mot natthimlen sitter språken på sina grenar. På pergamentet har orden egna rötter, som ibland går tvärs över grenarna.

**Flöde**
1. Välj en familj, en gren eller ett språk. Vägen dit markeras i trädet.
2. Listan under visar alla sju ord för det valda. Den säger vilka som hör ihop på grenen, vilka som hör ihop "över grengränsen" och vilka som "bryter grenen".
3. Tryck på en betydelse i listan, eller välj ord överst. Då byts orden och rötterna i trädet.
4. Fäll ut en ordgrupp för förklaring och källa. Gruppen som hör till det valda språket ligger först och är öppen.

På mobil vrids bilden: trädet till vänster, orden på pergamentet och rötterna längst till höger.

**Tangentbord:** hela trädet är ett tabbstopp. Pilarna går genom familj, gren och språk i ordning. Därefter kommer ljudknapparna, listan och förklaringarna.

**Skärmläsaren hör:** "Germanska, gren: svenska och engelska." Vid ordbyte läses grupperna upp, till exempel "Hund. Samma ursprung: hund, svenska och chien, franska." Linjerna är dolda för skärmläsaren, eftersom listan och förklaringarna säger samma sak.

**Styrkor:** svarar direkt på #4698. Skillnaden mellan språk och ord blir själva bilden, och luckorna syns på sin plats.

**Svagheter:** mest att ta in på en gång. På mobil är trädet nästan en skärm högt, så listan kräver rullning. "Bryter grenen" är vår formulering och bör läsas av någon språkkunnig.

**Vid cirka 20 ord:** trädet påverkas inte. Listan under blir lång och behöver ett filter, till exempel "visa bara ord som bryter grenen". Fler språk är svårare: över ungefär nio kolumner behöver datorn samma liggande form som mobilen.

**Bygge, medel till stor**
- `data`: språkens familj och gren, med Glottolog i `data/sources.json`. Det är en ny datamodell och kräver DasKrokodils ok.
- `js/sprakbord.js`: trädet, listan och linjerna, som mäts mot texternas plats och ritas om när bredden ändras.
- `css`: två former, stående och liggande. Panelen är 560 px bred i dag. Datorformen är ritad för cirka 1 050 px, så panelen måste breddas eller använda mobilformen.

## B3 Gissa först

**Idé:** gissa vilka ord som är släkt innan källorna får svara. Ljudet blir en ledtråd.

**Flöde**
1. Det svenska ordet står stort. Fyra ordlappar ligger bredvid.
2. Lyssna och kryssa för de ord du tror hör ihop med det, eller hoppa över gissningen.
3. "Visa svaret" sorterar orden i grupper med förklaring och källa. Lån räknas varken som rätt eller fel.
4. "Följde orden språkträdet?" jämför svaret med trädet. Tryck på ett språk för fler ord. Orden du inte har gissat på röjs inte.

**Tangentbord:** lapparna är vanliga kryssrutor med mellanslag. Efter svaret flyttas fokus till svarets rubrik. "Gissa om" flyttar det till första lappen och behåller kryssen.

**Skärmläsaren hör:** "Ett ord valt." vid kryss, och rubriken "Släktingarna till hund" när svaret visas.

**Styrkor:** mest engagerande och passar i klassrummet. Överraskningen med hund och chien blir tydlig, och ljudet får en uppgift.

**Svagheter:** ett extra steg för den som bara vill slå upp något. Svaret blir långt på mobil. Trädet kommer sist. Utgår alltid från svenskan.

**Vid cirka 20 ord:** fungerar som en serie, men behöver omgångar om fem till sju ord. Ordvalet behöver delas i ämnen.

**Bygge, medel**
- `js/sprakbord.js`: två lägen per ord (fråga och svar), minne av gissningar under besöket och meningarna som jämför med trädet.
- `css`: lappar, svarslista och träd.
- Många nya texter på fem språk. Utgångsordet måste väljas om för andra gränssnittsspråk, eftersom tyska inte finns bland orden.

## Inte kontrollerat

- Inte provat med en riktig skärmläsare, bara med tangentbord i Chromium.
- Inte provat på en riktig telefon eller i Safari och Firefox.
- Skisserna är hela sidor. De är inte provade i appens dialogruta.
- Bara svenska texter. Längre tyska och franska ord kan kräva mer plats, främst i B2 på mobil.
