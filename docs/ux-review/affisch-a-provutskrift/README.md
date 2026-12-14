# Provutskrift: affisch A, "Vad hände samtidigt?" (#2582, steg 2)

Utskrift till PDF från Chromium (A4, bakgrundsgrafik på) av `affisch-a.html`, och bilder av sidorna. Gjort 2026-12-09 på dataversion 6.7.1-dev. Webbtypsnitten var spärrade i molnet, så teckensnitten är reservtypsnitt.

| Fil | Vad |
|---|---|
| `a4-1000-sv.pdf`, `a4-1000-sv.png` | A4, år 1000, svenska (det godkända bladet från #2586) |
| `a4-1000-fr.pdf`, `a4-1000-fr.png` | A4, år 1000, franska (längst texter, visar att allt ryms) |
| `a4-2026-sv-tunt-ar.png` | A4, år 2026: ett tunt år med två kort, ingen utfyllnad |
| `a4-5000-sv-tomt-ar.png` | A4, år 5000: noll händelser |
| `a3-1000-sv.pdf`, `a3-1000-sv.png` | A3, samma blad skalat 1,414 gånger |

Egen utskrift: starta sidan (`bash scripts/build-site.sh` och `python3 -m http.server 8000 --directory dist`), öppna `http://localhost:8000/affisch-a.html?year=1000&lang=sv`, välj papper och tryck Skriv ut. Slå på bakgrundsgrafik och ta bort sidhuvud och sidfot.
