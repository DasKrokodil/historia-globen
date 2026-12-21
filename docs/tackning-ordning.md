# Föreslagen ordning för täckningsrundorna (#4309)

Beslutet 2026-12-21 (fråga 3, [docs/beslut/2026-12-21-faktabalans-och-granskare-fran-folk.md](beslut/2026-12-21-faktabalans-och-granskare-fran-folk.md)) säger att täckningsrundorna tar de tunna områdena först, med befolkning som stöd för ordningen. Här är ett förslag på den ordningen. Siffrorna kommer ur [tackning-per-invanare.md](tackning-per-invanare.md) (`python3 tools/tackning.py --per-invanare`, befolkning från Världsbanken, CC BY 4.0, hämtad 2026-12-21) och gäller main 2026-12-21. Kör skriptet igen före varje runda; ordningen kan ändras när länder fylls.

Det här är en lista över **var** det behövs fler händelser, inte vilka. Vilka händelser som läggs till avgörs i varje runda med öppnad källa enligt källpolicyn (CLAUDE.md). Inga fakta står här.

## Så valdes ordningen

1. Först folkrika länder (minst 25 miljoner invånare) som är märkta `thin` och har högst 0,1 händelser per miljon invånare.
2. Sedan folkrika länder som inte är märkta `thin` men ändå har låg täthet (Pakistan, Indien, Brasilien, Indonesien, Filippinerna): kortet håller riktlinjen, men landet syns lite i förhållande till hur många som bor där.
3. Sist grupper av mindre länder i samma område som har 0–7 händelser, så att en runda kan ta ett helt område på en gång.
4. Varje runda kopplas till de täckningsissues (#4298–#4308) vars period och område passar, så att samma händelse kan fylla både landet och perioden.
5. Högst en tredjedel krig per runda (dirigentens regel för omgången). Där landet redan har mycket krig (Bangladesh 67 %, Afghanistan 58 %) ska rundan bara lägga till annat än krig.

#4307 (kvinnors historia 1800–nu utanför Europa) och #4308 (muntlig historia som källtyp) gäller alla rundor och står därför inte på varje rad.

## Ordningen

| # | Land eller område | Invånare (miljoner) | Händelser | Per miljon | Varför här | Passar med |
|---:|---|---:|---:|---:|---|---|
| 1 | Bangladesh | 175,7 | 9 | 0,05 | Folkrikast av de tunna länderna; 6 av 9 händelser är krig | #4299 (Sydasien 500–999), #4301 (Asien 1900–1945) |
| 2 | Pakistan | 255,2 | 16 | 0,06 | Näst lägst täthet bland folkrika länder; inte `thin` men 16 händelser på 255 miljoner | #4299 (Sydasien), #4301 |
| 3 | Myanmar | 54,9 | 4 | 0,07 | `thin`, 4 händelser | #4299 (Sydostasien 500–999), #4300 (Sydostasien 1500–1799) |
| 4 | Thailand | 71,6 | 7 | 0,10 | `thin`, folkrikt | #4299, #4300 |
| 5 | Jemen | 41,8 | 2 | 0,05 | Lägst täthet av alla folkrika länder | #4300 (Västasien 1500–1799) |
| 6 | Venezuela | 28,5 | 2 | 0,07 | `thin`, 2 händelser | #4298 (Amerika 1500–1799), #4305 (Amazonas), #4302 (Amerika före 500) |
| 7 | Malaysia | 36,0 | 3 | 0,08 | `thin`, 3 händelser | #4299, #4300 |
| 8 | Nepal | 29,6 | 2 | 0,07 | `thin`, 2 händelser | #4299 (Sydasien) |
| 9 | Indien | 1 463,9 | 123 | 0,08 | Flest invånare; 123 händelser är få per invånare | #4305 (adivasi), #4301 |
| 10 | Brasilien | 212,8 | 21 | 0,10 | Folkrikast i Sydamerika, 21 händelser | #4305 (Amazonas), #4298, #4302 |
| 11 | Indonesien | 285,7 | 29 | 0,10 | Fjärde folkrikast, 29 händelser | #4299, #4300 |
| 12 | Filippinerna | 116,8 | 12 | 0,10 | Folkrikt, 12 händelser | #4299, #4300, #4301 |
| 13 | Arabiska halvön och Levanten: Jordanien, Förenade arabemiraten, Oman, Qatar | 11,5 / 11,5 / 5,5 / 2,9 | 0 / 1 / 0 / 0 | 0–0,09 | Fyra `thin`-länder med 0–1 händelser bredvid Jemen | #4300 (Västasien 1500–1799) |
| 14 | Östafrika: Uganda, Moçambique, Madagaskar | 51,4 / 35,6 / 32,7 | 6 / 4 / 4 | 0,11–0,12 | Tre folkrika `thin`-länder | #4299 (Afrika söder om Sahara 500–999), #4298 (Afrika 1800–1899), #4301 |
| 15 | Colombia | 53,4 | 7 | 0,13 | `thin`, folkrikt | #4298, #4305, #4302 |
| 16 | Västafrika: Elfenbenskusten, Kamerun, Niger, Burkina Faso | 32,7 / 29,9 / 27,9 / 24,1 | 5 / 7 / 7 / 3 | 0,12–0,25 | Fyra `thin`-länder med 20–33 miljoner invånare var | #4299, #4298, #4301 |
| 17 | Centralasien: Uzbekistan, Afghanistan, Tadzjikistan | 37,1 / 43,8 / 10,8 | 10 / 12 / 1 | 0,09–0,27 | `thin`; Afghanistan har 58 % krig | #4299 (Centralasien 500–999), #4300 (Centralasien 1500–1799) |
| 18 | Centralamerika: Nicaragua, Honduras | 7,0 / 11,0 | 0 / 1 | 0–0,09 | `thin`, 0–1 händelser | #4298 (Amerika 1500–1799), #4302 (Amerika före 500) |

## Att tänka på

- **Räkningen är platskortets.** En händelse räknas där kortet visar den (dagens gräns, 20 km kustmarginal, `includeEvents`). En punkt precis vid kusten kan ha hamnat i ett grannland på 1:50m (antagande i geografens fynd G8).
- **Taiwan och Vatikanstaten** saknas i Världsbankens befolkningsdata och står sist i listan utan täthet.
- **Små länder:** under 1 miljon invånare säger täthet lite. Små länder med 0 händelser (till exempel Karibiens östater) står i listan men inte i ordningen ovan; de kan tas i en områdesrunda (#3761 gäller regionerna).
- Sverige har 215 händelser på 10,6 miljoner invånare (20,3 per miljon). Det är avsiktligt för en svensk publik och inte något som rundorna ska jämna ut.
