# Språklabbet: tre grafiska alternativ (#4697, #4698, #4666)

Skisser: [a1 Klammerträdet](a1-klammertradet.html), [a2 Stjärnkartan](a2-stjarnkartan.html), [a3 Färgfälten](a3-fargfalten.html). Bilder på dator (1280 px) och mobil (400 px) i `bilder/`, tre lägen vardera: `ord`, `trad`, `ljud`.

## Vad som skaver i dag

- **Rutor i en ruta.** Fyra inramade kort i en inramad dialog. Ramarna syns mer än orden, och tjock vänsterkant mot streckad kant är svår att tolka.
- **Orden är för små.** De är innehållet, men 28 px mot 14 px brödtext ger ingen tydlig rangordning. Rubrik, etikett, ord, text och källa väger nästan lika.
- **Släktskapet syns inte, det står.** Man läser "samma ursprung" men ser inget som förbinder hund och chien.
- **Pillerknapparna** är en formulärkontroll, inte en del av språktemat.

Gemensamt för de tre: inga kort, orden är störst på sidan, ordvalet är ord i Fell och inte knappar i piller, och relationen visas både med form och i klartext.

## a1 Klammerträdet: trädet är sidan

**Idé.** Ett ljust uppslag. Till vänster delar klamrar upp familj, gren och språk. I mitten står orden. Till höger går ordens egna band: heldragen linje för samma ursprung, prickad för lån, ett kort streck med ring för annat ursprung. Språkens släktskap läses från vänster och ordens från höger, så man ser direkt att bandet från hund hoppar över dog och landar på chien.

**Styrkor.** Trädet står still när man byter ord, så det blir jämförbart. Under trädet står mönstret i ord ("Svenska och engelska hör till samma gren, men hund och dog räknas inte till samma grupp"). Meningarna räknas fram ur `ord.json` och klassificeringen, inget skrivs för hand. Tryck på en gren så markeras den och texten gäller bara den.

**Svagheter.** Mest information på en gång. Behöver en bred dialog (cirka 1 100 px). På mobil står grupptexterna långt under trädet. Språk som inte är med för ordet tar ändå en rad.

**Byggkostnad: medel till stor.** `js/sprakbord.js`: ny uppritning av kortet, en modul för klamrar och band (cirka 60 rader i skissen, ritas om vid storleksändring), meningarna i `data/ui/` på fem språk med böjningar. Klassificeringen behöver en datafil med källpost. CSS skrivs om.

## a2 Stjärnkartan: orden som stjärnbild

**Idé.** Mörk himmel som i resten av appen. Varje ord är ett himlatecken: fylld stjärna för samma ursprung, halv måne för lån, tom stjärna för annat ursprung. Streck binder ihop släktingar. Ordvalet ligger på en skala som liknar tidslinjen. Trädet är en andra himmel.

**Styrkor.** Ligger närmast observatorietemat. Snabbast att förstå: det som hör ihop sitter ihop. Samma tecken återkommer vid förklaringarna.

**Svagheter.** Lägena på himlen betyder ingenting, men kan läsas som avstånd eller geografi. Strecken går i kedja, så lånet ser ut att komma från chien fast det hör till hela gruppen. Ringen som ljudknapp måste förklaras. Fler än fem ord kräver nya lägen.

**Byggkostnad: medel.** `js/sprakbord.js`: lägen för dator och mobil, SVG-streck, växling mellan ord och träd. Ny CSS. Ingen ny text utöver trädets och ljudets.

## a3 Färgfälten: affischen

**Idé.** Panelen är ett enda fält i liggande band. Mässing är samma ursprung och har de största orden. Pergament med en randad kant mot mässingen är lånet. Mörka band är annat ursprung. Det valda ordet växer ihop med mässingsbandet. Trädet är samma fält delade i mindre rutor.

**Styrkor.** Störst ord och tydligast rangordning. Texten står intill sina ord, även på mobil. Bandens höjd följer innehållet, så det tål längre översättningar och fler ord.

**Svagheter.** Starkast färg, så det sticker ut från appens övriga paneler. Tomma ytor till höger om ensamma ord på dator. Trädet är mer en tabell än ett träd.

**Byggkostnad: liten till medel.** Mest CSS. `js/sprakbord.js` behåller grupperingen och får sortering samt en utfällbar del för trädet. Ingen mätning av lägen.

## Gemensamt

- **Kyrilliska och devanagari.** Sajtens typsnitt saknar tecknen. Skisserna ber om en rak antikva ur systemet, cirka 80 % av storleken, så att bokstavshöjden närmar sig Fell. Devanagari får högre radavstånd. Orden står i egna rader, stjärnlägen eller celler, så att ett annat typsnitt inte rubbar layouten. Utseendet varierar mellan enheter.
- **Uttal.** Ljudet finns inte än. Knapparna är märkta "skiss, inget ljud ännu", och talare och licens är platshållare. Spanska och finska visar "ingen inspelning" (a1: "inget ljud").
- **Trädet.** Alla tre länkar "Glottolog, CC BY 4.0" och säger att trädet är förenklat, att fler led finns och att grenarnas inbördes släktskap inte visas. Omstridda fall har en platshållare.

## Förstahandsval

**a1 Klammerträdet.** Det är det enda där trädet och orden säger något tillsammans: grannspråk kan ha olika ord och ord kan hänga ihop över grenarna. Är det för mycket att bygga nu är **a3** bästa snabba lyftet. Trädet från a1 kan läggas till senare.
