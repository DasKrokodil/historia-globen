# Rökprov i stället för hela webbläsartestet vid release (2026-12-26, #5053)

DasKrokodil 2026-12-26 (ordagrant, #4572, kommentar 8103901669): "Kan vi dra ner webbläsaretester till ett minimum" och därefter "Ja, förbered PRen och kör spåren samt med de föreslagna valen med förval."

Bakgrund: nattkörningarna 25 och 26 dec var röda (26 dec: tre jobb felande, tre avbrutna; felraderna står i #4385). Hela sviten (553 namngivna kontroller, 27 jobb) har blivit för stor och för skör för att vara ett krav för släpp. `docs/DEPLOYMENT.md` (steg 4, #1393) krävde att Chromium var grönt, medan GitHub-rulesetet för `production` bara kräver "Bygg och validera dist/" och "Release kommer från main".

## Beslut

1. Release-PR mot `production` kör bara **rökprovet**: Chromium, datorbredd och mobilbredd (400 px), i en egen körning med `ENDAST` (listan `ROKPROV` i `.github/workflows/browser-test.yml`). Tidsgräns 10 minuter; lokalt tog det 277 s och alla kontroller gick igenom.
2. **Hela sviten körs kvar** som förut: varje natt, söndagar (alla tre webbläsarna), på begäran (`workflow_dispatch`) och på en pull request med etiketten `alla-webbläsare`. Den är en **varning**, inte ett krav för släpp.
3. **Ingen kontroll är raderad** och ingen har flyttats. Rökprovet är en egen körning, inte ett nytt jobb i `tests/jobb.json`, så `scripts/kontrolltackning.mjs` (varje kontroll i exakt ett jobb) gäller oförändrat.
4. Firefox och WebKit ingår inte i rökprovet; de ligger kvar i söndagskörningen. Kravet i DEPLOYMENT.md steg 4 (#1393) om att Firefox och WebKit är krav vid release ersätts av detta beslut.

## Rökprovets kontroller

Listan är delar av kontrollnamn (substring, som `ENDAST` fungerar) och matchar 26 kontroller, plus de två som alltid körs. Några led träffar också syskonkontroller med samma namnbörjan.

| Led (del av kontrollnamn) | Skäl |
|---|---|
| ingen horisontell scroll | ingen sidoscroll i båda bredderna (400 px) före och efter menyer (tar också med två lärarrutor) |
| tidslinjen går att flytta | årtalsreglaget: ett klick ändrar året |
| årshopp vrider bara globen vid behov | Hoppa till år fungerar och globen vrids |
| årshoppet accepterar år, datum och felmeddelanden | inmatning och felmeddelanden i årshoppet |
| Lager öppnas | Lager-menyn öppnas |
| Platt vy öppnas | Platt vy öppnas |
| ett rike syns | ett rike ritas på kartan |
| en väg syns | en väg ritas på kartan |
| Fokus öppnas och följer ett rike | fokusläget och ett rike |
| Källor öppnas | Källor öppnas (tar också med två kontroller om Om projektet och Rapportera faktafel) |
| Sök och följ hittar händelser och riken | Sök |
| en händelse öppnas från Samtidigt | Samtidigt-kortet öppnas från en händelse |
| Samtidigt-kortet går till nästa händelse | Samtidigt-kortet |
| språkbytet laddar om sidan på det nya språket (#63) | språkbyte |
| tidslinjen, årshoppet, Platt vy, affischen och källorna på fem språk (#672) | språkbyte: texterna på fem språk |
| det publicerade temat Teknik startar via länk och visar bara sitt urval (#105) | ett tema startar |
| en länk startar en guidad tur vid rätt steg (#736) | en tur startar |
| menyn samlar knapparna: Samtidigt, Turer, Meny och språk uppe | menyn med Samtidigt, Turer och språk |
| språkknappen i översta raden (#1167) | språkknappen |
| hjälpen öppnas bara på begäran | startvyn: ingen oönskad ruta |
| sidan svarar, globen laddas | körs alltid: sidan startar och globen ritas; konsolfel räknas i varje körning |

Täckningen mot issuets lista: sidan startar, globen ritas, inga konsolfel, årtalsreglaget, Sök, Källor, språkbyte, ingen sidoscroll, Samtidigt-kortet, ett tema och en tur startar, på dator och mobil. Kontrollerna är befintliga; `ENDAST`-texten är lätt att ändra om något ska läggas till.

## Följd

Ett fel som bara hela sviten hittar (till exempel regionvyns marginaler) stoppar inte längre ett släpp utan syns i nattens körning, som tillsynen och #4385 bevakar. Rökprovet efter release (`production-check.yml`, beslut 2026-11-09) är oförändrat.

Pull requesten ändrar `.github/workflows/` och slås inte ihop utan DasKrokodils ok.
