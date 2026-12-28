# 2026-12-28: Stegknapparna ±1, ±10 och ±100 är tillbaka i nya sidan (del av #4572)

**Hans svar (ordagrant, #5159, 2026-12-28)** på frågan om stegknapparna ska tillbaka som en liten rad: "Ja, tillbaka stegknapparna".

**Min tolkning (inte hans ord):** ja till de sex stegknapparna som en liten rad vid tidsreglaget i nya sidan. Inget raderas av gamla ytor.

## Vad som gjorts

- Knapparna fanns kvar i `index.html` och i `Timeline` (`stepBtns`), men provläget Medaljer (`.prova-medaljer .step`, på i dev) dolde dem. En css-regel i nya sidan visar dem igen: samma knappar, samma kod, samma regler för tidsgränser, uppspelning och Samtidigt som förut. Hastighetsknappen är fortfarande dold.
- Raden ligger vid reglaget (ingen ny stapel), 44 px breda och 34 px höga (rutan runt är större), med `aria-label` ur de gamla texterna och tangentbord som vanliga knappar. På 400 px ryms alla sex på en rad utan sidoscroll. Inga nya texter.
- **Startbilden är oförändrad (K1):** knapparna göms medan startklassen `nya-start` gäller och kommer vid första trycket, som övriga extrakontroller.
- Jordens läge (miljoner år) följer den gamla ytans regler (samma knappar, samma `Timeline`).
- Kontrollerat i webbläsaren, 400 och 1280 px: +10 ger 2590 f.Kr., −1 ger 2591 f.Kr. Skärmbilder: `docs/storstadning/fas5/bilder/steg-4-*.png`.
