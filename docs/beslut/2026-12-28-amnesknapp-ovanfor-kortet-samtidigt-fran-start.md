# 2026-12-28: "Välj ett ämne" ovanför kortet och Samtidigt kvar från start (C2 och C3, del av #4572)

**DasKrokodil valde k1 och mellanreleasen 2026-12-26** (ordagrant i #4572, kommentar 8103901669).

**DasKrokodil (#4572, 2026-12-28), ordagrant:** "Ja till alla fyra" på granskningens beslut C1–C4 ([ny-sida-2026-12-28.md](../storstadning/fas5/granskning/ny-sida-2026-12-28.md), avsnitt C), med rapportens rekommendationer. Det här beslutet gäller C2 och C3.

- **C2:** "Välj ett ämne" ligger ovanför Visste du?-kortet med minst 16 px luft. Läsordning: årtal, glob, Välj ett ämne, kort. Det är den enda mässingsfyllda knappen.
- **C3:** Samtidigt-knappen står kvar från start (nio kontroller i stället för åtta) i stället för att dyka upp vid första trycket. Noterna visas bara när de gäller.

## Vad som ändrats (bara nya sidan; `?vy=dagens` och produktionen är oförändrade)

- `js/amnen-ark.js`: raden med ämnesknappen lyfts till 16 px över kortets (eller flikens) överkant och följer kortets höjd (ResizeObserver, fönsterstorlek). Utan kort ligger raden kvar längst ned som förut.
- `css/style.css`: kortet och fliken ligger längst ned, rakt över tidsraden, i stället för 74 px upp (på mobil styr `--ff-b` den gamla tidsradens 154 px, nu tidsradens mått). `#btn-panel` tas bort ur listan över det som göms av `body.nya-start`.
- Tomma-ytor-noten och figurnoten är fortfarande dolda vid start och visas efter första trycket bara när de gäller (rättat i granskning B, fynd 3). Ingen ny text, ingen ny översättning.
- Kontrollen `Ämnesvyn (k1-startbild)` kräver nu att Samtidigt syns vid start (högst 9 kontroller) och att knappen ligger minst 16 px ovanför kortet.

## Min tolkning (byggsessionens, inte hans ord)

- "Nio kontroller" tolkade jag som taket i startbildens mått (förut 8). Kortet flyttades ned så att knappen får luft ovanför; på mobil täcker kortet därför lite mer av södra klotet tills C1 (klotet högre upp) är gjort.

Mått och bilder: [startbild-k1.md](../storstadning/fas5/startbild-k1.md), avsnittet "C2 och C3".
