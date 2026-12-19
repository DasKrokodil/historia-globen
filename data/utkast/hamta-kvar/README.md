# Listor för `python3 tools/hamta_lokalt.py --allt-kvar`

Lägg en fil `<namn>.txt` här för varje samling filer som ska hämtas hemifrån (eller från GitHub Actions). Formatet är `--urls`: en rad per fil, `adress<TAB>filnamn` (filnamnet är valfritt), `#` är kommentar. Filnamnet utan `.txt` blir omgångens namn och grenen `inkommande/<namn>`. Finns grenen redan hoppas listan över; ta bort listan när filerna är inlästa.

Bara öppnade, kontrollerade adresser hör hemma här (källpolicyn): verktyget hämtar, det bedömer inte.
