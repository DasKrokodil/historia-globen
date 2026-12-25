# Listor för `python3 tools/hamta_lokalt.py --allt-kvar`

Lägg en fil `<namn>.txt` här för varje samling filer som ska hämtas hemifrån (eller från GitHub Actions). Formatet är `--urls`: en rad per fil, `adress<TAB>filnamn` (filnamnet är valfritt), `#` är kommentar. Filnamnet utan `.txt` blir omgångens namn och grenen `inkommande/<namn>`. Finns grenen redan hoppas listan över; ta bort listan när filerna är inlästa.

Bara öppnade, kontrollerade adresser hör hemma här (källpolicyn): verktyget hämtar, det bedömer inte.

## Bilder till händelser: `<namn>.bildsok`

Lägg en fil `<namn>.bildsok` här med ett händelse-id per rad (`#` är kommentar). Den körs som `--bildsok`: skriptet söker själv fria bilder på Commons till de händelser som saknar bild och hämtar högst fyra kandidater per händelse. Filnamnet utan `.bildsok` blir omgångens namn och grenen `inkommande/<namn>`. Händelserna måste finnas i `data/handelser/`. Ta bort filen när bilderna är inlästa.
