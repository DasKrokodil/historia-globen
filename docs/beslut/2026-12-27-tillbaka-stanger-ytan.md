# Tillbaka stänger den översta ytan (storstädning spår 1A, #5074, del av #4572)

**Datum:** 2026-12-27

**Beslutat på delegerat ok:** DasKrokodil valde k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669: "Ja, förbered PRen och kör spåren samt med de föreslagna valen med förval."). Rekommendationen i arkitektens rapport (`docs/storstadning/fas4/rapporter/ark-p0-forsiktig.md`, "Arkitekturbeslut som saknas") följdes.

**Beslut:** Medan en yta som Escape stänger är öppen (dialog, meny, popover eller bekräftelse; inte besked och uppdrag) ligger en markeringspost överst i historiken. Posten har samma adress som vyn. Tillbaka (popstate) stänger då den översta ytan i stället för att byta vy. Är en yta kvar öppen läggs en ny markering, så att varje Tillbaka stänger en yta. Stängs den sista ytan på annat sätt (krysset, Escape) tas markeringen bort med `history.back()`, så att nästa Tillbaka går till föregående vy som förut.

**Ändrar:** historikmodellen i [2026-11-05-adress-501.md](2026-11-05-adress-501.md) ("bakåt/framåt blir bara vid större steg") och [2026-11-08-adress-version.md](2026-11-08-adress-version.md): ytor får nu en egen post, men bara som markering utan egen adress. Versionsräknaren (#865, #893) är orörd: en Tillbaka som stänger en yta läser inte in vyn och räknar inte upp versionen.

**Länkar:** Adressformatet ändras inte. Delad länk och gamla länkar (`y=`, `c=`, `f=`, `l=`, `k=`, `g=`, `t=`, `s=`, `u=`, `m=lektion`, `j=`) fungerar som förut, och markeringen syns aldrig i Dela. `address.js` skriver med `history.state` kvar (replaceState) så att markeringen inte skrivs över. Har vyn bytt adress medan en yta var öppen (en tur har tagit ett steg) räknas markeringen som borta och Tillbaka går som vanligt.

**Snabbt Tillbaka:** Varje popstate hanteras för sig. Först stängs ytorna en i taget, därefter går Tillbaka vidare till föregående vy. En popstate som `history.back()` från stängningen själv orsakar ignoreras (räknare `skip`). Framåt till en markering utan öppen yta går tillbaka över den.

**Kod:** `js/controllers/back.js` (ny), `js/surfaces.js` (`escapable()`, `closeTop()`, kroken `onChange`), `js/controllers/address.js` (frågar `app.back.consume()` först i popstate), `js/main.js` (skapar den före adressen).

**Utanför den här delen:** Samtidigt-panelen och platskortet (grupperna `sidopanel` och `kort`) har ingen markering, eftersom panelen är öppen från start i bred skärm och Escape inte stänger den centralt. De följer i en egen pull request om DasKrokodil vill ha dem med.

**Test:** `tests/back.test.mjs` (markering, ett steg i taget, krysset tar bort posten, ändrad adress) och webbläsarkontrollen "Tillbaka stänger ytan" i `tests/webblasare.mjs`.
