# Bilder till nya händelser hämtas med samma knapp som allt annat (#4981)

Datum: 2026-12-25. DasKrokodil: "Gör som rekommenderat och uppdatera action för hämtning av filer på GitHub".

## Beslut
1. En ny omgång händelser som behöver bilder får en lista `data/utkast/hamta-kvar/<namn>.bildsok` med ett händelse-id per rad. "Hämta allt kvar" läser den i läget `allt-kvar`, så inget behöver skrivas in i fälten.
2. Första listan är `seder-omgang-a`, de 15 händelserna i #4993.
3. Arbetsflödet `.github/workflows/hamta-kvar.yml` är oförändrat. Det kör redan `tools/hamta_lokalt.py`, och ändringen ligger där.
4. Skriptet hämtar bara kandidater. Licens och motiv bedöms efteråt enligt källpolicyn.
