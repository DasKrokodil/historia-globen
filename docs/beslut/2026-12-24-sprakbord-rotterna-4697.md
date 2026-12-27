# Språklabbet: rotsystemet C1 och språkens släktträd i data/ord.json (#4697, #4698)

**Datum:** 2026-12-24

DasKrokodil valde i tråden: "ja, kör på C1 med de två tilläggen". Skisserna och jämförelsen finns i pull request #4715. Till släktträdet (#4698) hade han redan sagt ja.

## Beslut

1. **Formen är C1 Rötterna.** Språkens släktträd ritas som ett rotsystem och orden trycks fram ett och ett i rotspetsarna. Ord med samma ursprung binds ihop.
2. **Två tillägg från C2:** förklaringen väntar när den nämner ord som inte är framme ("Läs den ändå"), och prickar under orden visar hur många som är framme.
3. **Knutpunkt i stället för ett ord i mitten.** När tre eller fler ord är släkt möts linjerna i en ring, så att inget ord ser ut som de andras ursprung. Ryms ingen ring, vilket händer på mobil, går linjerna från ord till ord.
4. **Trädet ligger i `data/ord.json` (`tree`)**: familj, gren och språk, med Glottologs sida per språk som källa (CC BY 4.0).
5. **Ord och språkens historia hålls isär** (DasKrokodil samma dag). Språklabbet handlar om enskilda ord. Trädet visar bara vilka språk som är släkt, inte hur de växte fram, och det står i panelen. Språkens historia blir i så fall en egen vy med eget beslut.
6. **Fortfarande ett provläge** (`?prova=sprakbord`) med samma sju ord.

## Varför
Trädet gör det tydligt att ord och språk är släkt på olika sätt: *hund* och *chien* hör ihop fast språken sitter på olika grenar.

## Berör
`js/sprakbord.js`, `js/sprakbord-rot.js`, `css/style.css`, `data/ord.json`, `schemas/ord.schema.json`; #4200, #4697, #4698, #4666.
