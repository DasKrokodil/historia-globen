# 2026-12-28: startbilden i nya sidan slimmas enligt k1, kombination A (del av #4572)

**DasKrokodil valde k1 och mellanreleasen 2026-12-26** (ordagrant i #4572, kommentar 8103901669).

**DasKrokodil (#4572, 2026-12-27), ordagrant.** Efter en skärmbild av startbilden: "Jag trodde det var en något mer slimmad design som skulle till. [...] det känns fortfarande som att det är väldigt mycket information och väldigt oklart vad det man ska göra på sidan". Därefter: "Ge mig en plan för hur vi kommer till det K1 versionen vi valt", och på planen (punkt 1: startbilden enligt K1-A): "Ja, behåll ämnesnamnen, och starta startbilds-sessionen".

**Min tolkning (byggsessionens, inte hans ord):** "slimmad" betyder kombination A i `docs/storstadning/fas4/kombination.md`: en mening om vad sajten är (V5), "Välj ämne" som enda tydliga första val, Sök och Meny i toppraden, hemvyn med flaggskeppet (mammut och pyramid, S1) som startbild, och sådant som inte behövs vid start dolt. Mått: högst 7–8 kontroller vid start, fri yta över 58 %, Hastings med källa på färre än 6 tryck, Sök "Rom" högst 3, samtidighet 0–1 tryck, startvikten oförändrad.

## Vad som ändras (bara i nya sidan, dev-bygget; `?vy=dagens` och produktionen är oförändrade)

- `body.nya-start` sätts när ämnesvyn startar (`js/amnen-start.js`) och tas bort vid första tryck, tangent eller hjul. Medan klassen finns:
  - **En mening** under årtalet, också på mobil: den befintliga `brand.tagline` ("Dra i tiden och se vad som hände samtidigt i världen."), som redan finns på alla fem språk. Ingen ny text, så ingen ny översättning.
  - **"Välj ett ämne"** är fylld i mässing: det enda tydliga första valet.
  - **Dolt tills besökaren rör något:** tomma-ytor-noten, figurnoten, Samtidigt-knappen i toppraden, Visste du?-kortets handtag, Dölj, "Visa stater och områden/Fler lager", Överraska mig och rutan med händelserna. Kortet visar meningen, "Två källor stämmer" och knappen Källor. Källraderna per led (K1) kommer tillbaka vid första trycket.
  - Hemvyn visar meningen i kortet (provläget Medaljer göms den, så hemvyn sa inte varför de två medaljerna stod där).
- **Rymdobjekt i rörelse** (banorna och noten "Schematiska banor…") är av vid start i nya sidan, som väsen, musik och relief (beslut 2026-12-27). Ett sparat val i Lager gäller före. Det gäller "inget lager syns vid start".
- Inget raderas. Allt ligger kvar i koden och kommer tillbaka vid första tryck eller i gamla läget.

## Två avvägningar som är mina och som DasKrokodil kan vända

1. **Källraden under texten (K1) visas först efter första trycket**, inte vid start; vid start finns "Två källor stämmer" och en knapp Källor. Skälet: med fyra källänkar på kortet blev startbilden 13 kontroller och fri yta 45 %. Vill han ha källorna synliga direkt kostar det cirka fem kontroller och 16 procentenheter fri yta.
2. **Samtidigt-knappen i toppraden väntar tills första trycket.** K1-A:s hemvy är själva ingången till samtidighet (0 tryck), och 8-kontrollstaket rymmer inte en tredje toppknapp. Efter första trycket är knappen tillbaka där den stod.

## Följder
- Mått före och efter: `docs/storstadning/fas5/startbild-k1.md`.
- Ändrar ingen data, inga kategorier, ingen datamodell. Kontrollen `Ämnesvyn (k1-startbild)` i jobbet amnen (`tests/jobb.json`).
