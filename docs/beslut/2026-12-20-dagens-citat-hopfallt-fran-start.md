# Dagens citat börjar hopfällt på alla skärmar (2026-12-20, #4178, del av #566 och #4103)

Beslutat: DasKrokodil sa ja 2026-12-20 ("Ja till alla", beslut 2 i användargranskningen, fynd S-02).

## Beslut

Dagens citat på startsidan börjar som en hopfälld rad på alla skärmbredder, inte bara på smal skärm (#4134):

- Raden visar **"DAGENS CITAT · 1893 ▾"** (etiketten, citatets år och en pil) och ×. Ett tryck på raden fäller ut citatet, personen, Källa och Visa originalet; ett nytt tryck fäller ihop det. Valet minns under sessionen (`hg-citat-utfallt`).
- Knappen är en riktig `button` med `aria-expanded`, `aria-controls` och namn ("Visa Dagens citat" / "Fäll ihop Dagens citat"), 44 px hög. × är 44 × 44 px (var 28 px med osynlig tryckyta). Raden växer inte av det.
- Medan raden är hopfälld är knappen det enda tabbstoppet i raden; × nås med Tab när raden är utfälld (× stänger för gott, #3649, oförändrat). Raden tar aldrig fokus vid sidstart.
- Utfälld rad ligger ovanför Visste du?-kortet, så att Källa och Visa originalet inte hamnar under kortets bildtexter.
- På surfplatta (761–1100 px) tar Visste du?-kortet hänsyn till rubrikplattans verkliga höjd (knapparnas höjd mäts av `js/ui/viewmenu.js`, `--tablet-actions-reserve`), så att plattan inte längre ligger halvt över kortet.

Det som beslutats i #3558 (raden i toppen, samma urval, original och översättning, dold i tur, lektion, Platt karta m.m.), 2026-12-13 och #4134 (2026-12-19) gäller som förut. Citatraden är inte en ruta med stängregel i `js/surfaces.js`; den ligger i sidhuvudet och stängs med × som förut.

## Inte gjort

Raden ligger kvar i sidhuvudet (DOM-ordningen före menyerna), eftersom en omflyttning ändrar tabbordningen för hela sidhuvudet; hopfälld är det bara ett tabbstopp. Ingen ny text (`quote.title`, `quote.strip.expand` och `quote.strip.collapse` finns på alla fem språken). `ux-tillganglighet` granskar i batch före release (om raden ska flyttas efter menyerna i DOM-ordningen är ett separat beslut).
