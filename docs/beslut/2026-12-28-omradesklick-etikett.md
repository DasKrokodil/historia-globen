# 2026-12-28: Områdesklick i nya sidan visar först en liten etikett (del av #4572)

**Hans svar (ordagrant, #4572, 2026-12-28)** på min rekommendation 3 (en händelsemarkör vinner över områden, och ett tryck på ett område visar bara en liten etikett): "Ja till alla tre".

**Min tolkning (inte hans ord):** i nya sidan vinner en händelsemarkör över områdena, och ett tryck på ett område (land, landskap, rike eller religionsområde) visar bara en liten etikett med namnet. Det fulla kortet öppnas först från etiketten ("Mer om …"). Gamla läget (`?vy=dagens`) är oförändrat.

## Vad som gjorts

- Ny modul `js/ui/omrade-etikett.js`: en liten ruta vid tryckpunkten med namnet och knappen "Mer om {namn}" (44 px hög). Den stängs av nästa tryck, Escape eller ett tryck utanför. Den skapas bara av nya sidan (`app.omradeEtikett`, satt i `js/amnen-ark.js`); utan den gör `js/main.js` som förut.
- **Markör före område:** redan så i koden (markörer, sedan vägar, händelsens yta, religion, plats, rike); ordningen är oförändrad. Etiketten ersätter bara det som området förut öppnade direkt.
- **Land och landskap:** namnet ur platskortet (`app.places.etikettAt`), kortet öppnas från "Mer om". Platsen man redan följer öppnar sitt kort direkt, som förut.
- **Rike:** en enda träff ger etiketten; flera träffar visar den befintliga listan "Vilket område?" (den är redan en lista med bara namn).
- **Religionsområde:** etikett med religionens namn; rutan med religion och stat öppnas från "Mer om".
- Ny text `amne.omradeMer` ("Mer om {name}") på alla fem språk.
- Kontrollerat i webbläsaren (400 och 1280 px): tryck på kristet område ger etiketten "Kristendom", "Mer om Kristendom" öppnar religionsrutan; tryck på Kalifornien ger etiketten och "Mer om Kalifornien" öppnar kortet. Skärmbilder: `docs/storstadning/fas5/bilder/omrade-3-*.png`.
