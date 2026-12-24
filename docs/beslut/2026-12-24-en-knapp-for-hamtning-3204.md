# En knapp för all hämtning på GitHub

**Datum:** 2026-12-24

## Beslut
DasKrokodil bad 2026-12-24: "Uppdatera action i GitHub för hämtning." Förslaget nedan gäller när han har godkänt pull requesten.

1. **"Hämta allt kvar" är den enda knappen som behövs.** Den tar alla omgångar och listor i `data/utkast/hamta-kvar/` och kör sedan "Hämta språkljud", en i taget så att Wikimedia aldrig får två hämtningar samtidigt.
2. **"Hämta musik" tas bort.** Fem av dess sex filer finns i grenen `inkommande/musik`. Den sjätte och all kommande musik läggs som listor i `data/utkast/hamta-kvar/`.
3. **Varje körning skriver en sammanfattning på svenska:** nya grenar, vad som saknas och varför, och kommandon att klistra in hemma.
4. **Färgen säger om något ska göras.** Rött: nya grenar att läsa in, eller något som går att åtgärda. Grönt: inget nytt. Det som bara går att hämta hemifrån gör inte körningen röd.
5. **Spärrar kringgås inte.** Svarar en webbplats med en webbläsarkontroll hämtas sidan hemifrån. User-Agent är alltid projektets egen.

## Varför
Tre knappar var svåra att hålla reda på, och en röd körning sa inte vad som behövde göras. Sidorna i #3204 kunde dessutom inte sparas ens hemifrån, eftersom verktyget kastade alla webbsidor.

## Berör
#3204, #4498, #4723, #472, `.github/workflows/hamta-kvar.yml`, `.github/workflows/hamta-sprakljud.yml`, `tools/hamta_lokalt.py`, [docs/hamta-lokalt.md](../hamta-lokalt.md), [2026-12-10-skript-for-stora-hamtningar.md](2026-12-10-skript-for-stora-hamtningar.md).
